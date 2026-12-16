// Tiny API for the /admin page: public config read, password login, config write.
// No dependencies. Run it behind nginx (see README, "Admin and API").
//
//   node --env-file-if-exists=.env server/index.ts

import { createHash } from 'node:crypto'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { resolve } from 'node:path'

import { parseSiteConfig } from '../src/lib/siteConfig.ts'
import { FailureLimiter, MAX_PASSWORD_LENGTH, Sessions, sleep, verifyPassword } from './auth.ts'
import { ConfigStore } from './store.ts'

// ---- configuration ------------------------------------------------------------------

const env = process.env
const PORT = Number(env.PORT ?? 3250)
const HOST = env.HOST ?? '127.0.0.1'
const DATA_DIR = resolve(env.DATA_DIR ?? 'data')
const PASSWORD_HASH = env.ADMIN_PASSWORD_HASH ?? ''
const SESSION_SECRET = env.SESSION_SECRET ?? ''
const COOKIE_SECURE = env.COOKIE_SECURE !== '0'
const TRUST_PROXY = env.TRUST_PROXY === '1'
const ALLOWED_ORIGIN = env.ALLOWED_ORIGIN ?? ''
const SESSION_TTL_MS = 8 * 60 * 60 * 1000
const MAX_BODY = 256 * 1024

if (!PASSWORD_HASH.startsWith('scrypt$')) {
  console.error('ADMIN_PASSWORD_HASH is missing. Create one with: node server/hash-password.ts')
  process.exit(1)
}
if (SESSION_SECRET.length < 32) {
  console.error('SESSION_SECRET must be at least 32 characters (hash-password.ts prints one).')
  process.exit(1)
}

const COOKIE = 'eztxm_admin'
const store = new ConfigStore(DATA_DIR)
const sessions = new Sessions(SESSION_SECRET, SESSION_TTL_MS)
// 5 wrong passwords per address per 15 minutes, and 40 across everyone, so a botnet
// can't simply spread a guessing run over many addresses.
const perIp = new FailureLimiter(5, 15 * 60 * 1000)
const global = new FailureLimiter(40, 15 * 60 * 1000)

// ---- helpers ------------------------------------------------------------------------

const log = (event: string, extra: Record<string, unknown> = {}) =>
  console.log(JSON.stringify({ t: new Date().toISOString(), event, ...extra }))

function clientIp(req: IncomingMessage): string {
  if (TRUST_PROXY) {
    const real = req.headers['x-real-ip']
    if (typeof real === 'string' && real.length < 64) return real
  }
  return req.socket.remoteAddress ?? 'unknown'
}

function send(
  res: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string | string[]> = {},
) {
  const payload = body === undefined ? '' : JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  })
  res.end(payload)
}

class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const type = req.headers['content-type'] ?? ''
  if (!type.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'Send JSON (Content-Type: application/json)')
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += (chunk as Buffer).length
    if (size > MAX_BODY) throw new HttpError(413, 'Request is too large')
    chunks.push(chunk as Buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'The request body is not valid JSON')
  }
}

function cookieOf(req: IncomingMessage, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return undefined
}

const sessionCookie = (value: string, maxAgeSec: number) =>
  `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${COOKIE_SECURE ? '; Secure' : ''}`

/** State-changing requests must come from our own pages. */
function assertSameSite(req: IncomingMessage) {
  // A custom header can't be sent cross-site without a CORS preflight, and we never allow one.
  if (req.headers['x-requested-with'] !== 'eztxm-admin') throw new HttpError(403, 'Forbidden')
  const origin = req.headers.origin
  if (origin) {
    const ok = ALLOWED_ORIGIN
      ? origin === ALLOWED_ORIGIN
      : (() => {
          try {
            return new URL(origin).host === req.headers.host
          } catch {
            return false
          }
        })()
    if (!ok) throw new HttpError(403, 'Forbidden')
  }
}

function requireAdmin(req: IncomingMessage) {
  if (!sessions.verify(cookieOf(req, COOKIE))) throw new HttpError(401, 'Please sign in')
}

// ---- routes -------------------------------------------------------------------------

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const path = url.pathname.replace(/\/+$/, '') || '/'
  const method = req.method ?? 'GET'
  const isAdmin = path.startsWith('/api/admin')
  if (isAdmin) res.setHeader('Cache-Control', 'no-store')

  if (method === 'GET' && path === '/api/health') return send(res, 200, { ok: true })

  // Public: what the site renders. Revalidated with an ETag so edits show up at once.
  if (method === 'GET' && path === '/api/config') {
    const stored = await store.read()
    const body = JSON.stringify({
      config: stored?.config ?? null,
      updatedAt: stored?.updatedAt ?? null,
    })
    const etag = `"${createHash('sha1').update(body).digest('base64url')}"`
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { ETag: etag, 'Cache-Control': 'no-cache' })
      return res.end()
    }
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      ETag: etag,
    })
    return res.end(body)
  }

  if (method === 'GET' && path === '/api/admin/session') {
    return send(res, 200, { authenticated: sessions.verify(cookieOf(req, COOKIE)) })
  }

  if (method === 'POST' && path === '/api/admin/login') {
    assertSameSite(req)
    const ip = clientIp(req)
    const wait = Math.max(perIp.blockedFor(ip), global.blockedFor('*'))
    if (wait > 0) {
      log('login.blocked', { ip })
      return send(
        res,
        429,
        { error: 'Too many attempts. Try again later.', retryAfter: wait },
        {
          'Retry-After': String(wait),
        },
      )
    }
    const body = await readJson(req)
    const password =
      typeof body === 'object' && body !== null && 'password' in body
        ? (body as { password: unknown }).password
        : undefined
    const ok =
      typeof password === 'string' &&
      password.length > 0 &&
      password.length <= MAX_PASSWORD_LENGTH &&
      (await verifyPassword(password, PASSWORD_HASH))
    if (!ok) {
      perIp.fail(ip)
      global.fail('*')
      log('login.failed', { ip })
      await sleep(400)
      return send(res, 401, { error: 'That password is not right.' })
    }
    perIp.reset(ip)
    const { token, maxAgeSec } = sessions.create()
    log('login.ok', { ip })
    return send(
      res,
      200,
      { authenticated: true },
      { 'Set-Cookie': sessionCookie(token, maxAgeSec) },
    )
  }

  if (method === 'POST' && path === '/api/admin/logout') {
    assertSameSite(req)
    sessions.destroy(cookieOf(req, COOKIE))
    return send(res, 200, { authenticated: false }, { 'Set-Cookie': sessionCookie('', 0) })
  }

  if (method === 'PUT' && path === '/api/admin/config') {
    assertSameSite(req)
    requireAdmin(req)
    const body = await readJson(req)
    const candidate =
      typeof body === 'object' && body !== null && 'config' in body ? body.config : undefined
    const parsed = parseSiteConfig(candidate)
    if (!parsed.ok)
      return send(res, 400, { error: 'Some fields need fixing.', errors: parsed.errors })
    const stored = await store.write(parsed.value)
    log('config.saved', { ip: clientIp(req) })
    return send(res, 200, { config: stored.config, updatedAt: stored.updatedAt })
  }

  if (method === 'DELETE' && path === '/api/admin/config') {
    assertSameSite(req)
    requireAdmin(req)
    await store.clear()
    log('config.reset', { ip: clientIp(req) })
    return send(res, 200, { config: null, updatedAt: null })
  }

  const known = [
    '/api/health',
    '/api/config',
    '/api/admin/session',
    '/api/admin/login',
    '/api/admin/logout',
    '/api/admin/config',
  ]
  if (known.includes(path)) return send(res, 405, { error: 'Method not allowed' })
  return send(res, 404, { error: 'Not found' })
}

const server = createServer((req, res) => {
  handle(req, res).catch((err: unknown) => {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message })
    log('error', { message: err instanceof Error ? err.message : String(err) })
    return send(res, 500, { error: 'Something went wrong.' })
  })
})
server.requestTimeout = 15_000
server.headersTimeout = 10_000

server.listen(PORT, HOST, () => log('listening', { host: HOST, port: PORT, dataDir: DATA_DIR }))

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)))
}
