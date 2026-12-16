import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

type ScryptOptions = { N: number; r: number; p: number; maxmem: number }
const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>

// N=2^15, r=8, p=1 needs ~32 MB, so give scrypt headroom.
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }

export const MAX_PASSWORD_LENGTH = 256

/** Format: scrypt$N$r$p$salt$hash (base64). */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 64, COST)
  return ['scrypt', COST.N, COST.r, COST.p, salt.toString('base64'), key.toString('base64')].join(
    '$',
  )
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (password.length > MAX_PASSWORD_LENGTH) return false
  const [scheme, n, r, p, saltB64, keyB64] = stored.split('$')
  if (scheme !== 'scrypt' || !n || !r || !p || !saltB64 || !keyB64) return false
  const salt = Buffer.from(saltB64, 'base64')
  const expected = Buffer.from(keyB64, 'base64')
  const params = { N: Number(n), r: Number(r), p: Number(p), maxmem: COST.maxmem }
  // Never trust cost parameters blindly: a bad env value must not be able to hang the server.
  if (
    !Number.isInteger(Math.log2(params.N)) ||
    params.N > 2 ** 20 ||
    params.r > 32 ||
    params.p > 4
  ) {
    return false
  }
  const key = await scrypt(password, salt, expected.length, params)
  return key.length === expected.length && timingSafeEqual(key, expected)
}

const b64url = (buf: Buffer) => buf.toString('base64url')

/**
 * Stateless-looking tokens (id.expiry.signature) backed by an in-memory allow-list, so
 * logging out really revokes a session. A restart logs everyone out, which is fine for a
 * single-admin tool.
 */
export class Sessions {
  private readonly secret: string
  private readonly ttlMs: number
  private readonly active = new Map<string, number>()

  constructor(secret: string, ttlMs: number) {
    this.secret = secret
    this.ttlMs = ttlMs
  }

  private sign(id: string, exp: number) {
    return b64url(createHmac('sha256', this.secret).update(`${id}.${exp}`).digest())
  }

  create(): { token: string; maxAgeSec: number } {
    this.prune()
    while (this.active.size >= 20) {
      const oldest = this.active.keys().next().value
      if (oldest === undefined) break
      this.active.delete(oldest)
    }
    const id = b64url(randomBytes(18))
    const exp = Date.now() + this.ttlMs
    this.active.set(id, exp)
    return {
      token: `v1.${id}.${exp}.${this.sign(id, exp)}`,
      maxAgeSec: Math.floor(this.ttlMs / 1000),
    }
  }

  verify(token: string | undefined): boolean {
    if (!token) return false
    const [v, id, expStr, sig] = token.split('.')
    if (v !== 'v1' || !id || !expStr || !sig) return false
    const exp = Number(expStr)
    if (!Number.isFinite(exp) || exp < Date.now()) return false
    const expected = Buffer.from(this.sign(id, exp))
    const given = Buffer.from(sig)
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false
    return this.active.get(id) === exp
  }

  destroy(token: string | undefined) {
    const id = token?.split('.')[1]
    if (id) this.active.delete(id)
  }

  private prune() {
    const now = Date.now()
    for (const [id, exp] of this.active) if (exp < now) this.active.delete(id)
  }
}

/** Counts failures per key inside a window. */
export class FailureLimiter {
  private readonly max: number
  private readonly windowMs: number
  private readonly hits = new Map<string, { count: number; resetAt: number }>()

  constructor(max: number, windowMs: number) {
    this.max = max
    this.windowMs = windowMs
  }

  /** Seconds until the key may try again, or 0 when it may. */
  blockedFor(key: string): number {
    const e = this.hits.get(key)
    if (!e) return 0
    if (e.resetAt < Date.now()) {
      this.hits.delete(key)
      return 0
    }
    return e.count >= this.max ? Math.ceil((e.resetAt - Date.now()) / 1000) : 0
  }

  fail(key: string) {
    const now = Date.now()
    const e = this.hits.get(key)
    if (!e || e.resetAt < now) this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
    else e.count++
    if (this.hits.size > 5000) this.hits.clear()
  }

  reset(key: string) {
    this.hits.delete(key)
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
