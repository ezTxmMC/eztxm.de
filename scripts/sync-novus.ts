// Works out how much of each repo is written in Novus and writes src/data/novus-share.json.
//
// GitHub doesn't know the Novus language (.nv / .nvh), so its language bar calls Volt Launcher
// "TypeScript" and Novus itself "C". This counts source bytes by file extension instead:
//
//   share = (.nv + .nvh bytes) / (all source-code bytes)
//
// Novus counts as the repo's language ("dominant") when it has more bytes than any single other
// language, with extensions grouped the way GitHub groups them (.ts + .tsx = TypeScript, ...).
//
// Generated and vendored folders (bootstrap/, dist/, node_modules/, ...) are left out, otherwise
// Novus's checked-in C snapshot would swamp the real code. The result is an estimate from file
// sizes, not from lines.
//
// Runs before every build. A GITHUB_TOKEN lifts the 60-requests-an-hour limit (this needs about
// 40 requests). If anything fails, the committed snapshot is kept.
//
//   GITHUB_TOKEN=$(gh auth token) node scripts/sync-novus.ts

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { GITHUB_USER } from '../src/lib/github.ts'
import { orgs } from '../src/data/orgs.ts'

const outFile = fileURLToPath(new URL('../src/data/novus-share.json', import.meta.url))

/** Source extensions, grouped into languages the way GitHub groups them. */
const LANGUAGE_OF: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  mts: 'TypeScript',
  cts: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  java: 'Java',
  kt: 'Kotlin',
  kts: 'Kotlin',
  go: 'Go',
  rs: 'Rust',
  c: 'C',
  h: 'C',
  cc: 'C++',
  cpp: 'C++',
  hpp: 'C++',
  cs: 'C#',
  py: 'Python',
  dart: 'Dart',
  swift: 'Swift',
  rb: 'Ruby',
  php: 'PHP',
  lua: 'Lua',
  gd: 'GDScript',
  vue: 'Vue',
  svelte: 'Svelte',
  astro: 'Astro',
  sh: 'Shell',
  bash: 'Shell',
  ps1: 'PowerShell',
  css: 'CSS',
  scss: 'CSS',
  html: 'HTML',
  qml: 'QML',
  nv: 'Novus',
  nvh: 'Novus',
}
const SKIP =
  /(^|\/)(node_modules|dist|build|vendor|third_party|bootstrap|release|out|target|coverage|\.next|\.nuxt|generated)\//

const token = process.env.GITHUB_TOKEN
const headers: Record<string, string> = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'eztxm.de-build',
}
if (token) headers.Authorization = `Bearer ${token}`

class RateLimited extends Error {}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers,
    signal: AbortSignal.timeout(20_000),
  })
  if (res.status === 403 || res.status === 429) throw new RateLimited(`${res.status} on ${path}`)
  if (!res.ok) throw new Error(`${res.status} on ${path}`)
  return (await res.json()) as T
}

interface RepoInfo {
  full_name: string
  fork: boolean
  size: number
  default_branch: string
  pushed_at: string
}
interface Tree {
  truncated: boolean
  tree: { path: string; type: string; size?: number }[]
}

export interface NovusShareFile {
  generatedAt: string
  /**
   * Lower-case owner/name -> Novus share (0..1), Novus source bytes, and whether Novus is the
   * repo's largest language. Only repos that use Novus.
   */
  repos: Record<string, { share: number; bytes: number; dominant: boolean }>
  /**
   * Every repo that was scanned, with its last push at the time. A repo whose push time is
   * unchanged is not scanned again, so repeat builds cost a handful of requests, not forty.
   */
  checked: Record<string, string>
}

async function readPrevious(): Promise<NovusShareFile | null> {
  try {
    const data = JSON.parse(await readFile(outFile, 'utf8')) as Partial<NovusShareFile>
    const current =
      data.repos &&
      data.checked &&
      Object.values(data.repos).every((r) => typeof r.dominant === 'boolean')
    if (current) return data as NovusShareFile
  } catch {
    // No usable snapshot yet: scan everything.
  }
  return null
}

async function run(previous: NovusShareFile | null) {
  const logins = [GITHUB_USER, ...orgs.filter((o) => o.browsable).map((o) => o.login)]
  const found = new Map<string, RepoInfo>()
  for (let i = 0; i < logins.length; i++) {
    const path = i === 0 ? `/users/${logins[i]}/repos` : `/orgs/${logins[i]}/repos`
    for (const r of await gh<RepoInfo[]>(`${path}?per_page=100`))
      found.set(r.full_name.toLowerCase(), r)
  }

  const repos: NovusShareFile['repos'] = {}
  const checked: NovusShareFile['checked'] = {}
  let scanned = 0
  for (const [key, r] of found) {
    if (r.fork || r.size === 0) continue
    if (previous?.checked[key] === r.pushed_at) {
      checked[key] = r.pushed_at
      const kept = previous.repos[key]
      if (kept) repos[key] = kept
      continue
    }
    const tree = await gh<Tree>(`/repos/${r.full_name}/git/trees/${r.default_branch}?recursive=1`)
    scanned++
    if (tree.truncated) continue
    checked[key] = r.pushed_at
    const bytes = new Map<string, number>()
    let total = 0
    for (const e of tree.tree) {
      if (e.type !== 'blob' || !e.size || SKIP.test(e.path)) continue
      const name = e.path.slice(e.path.lastIndexOf('/') + 1)
      const dot = name.lastIndexOf('.')
      const language = dot > 0 ? LANGUAGE_OF[name.slice(dot + 1).toLowerCase()] : undefined
      if (!language) continue
      total += e.size
      bytes.set(language, (bytes.get(language) ?? 0) + e.size)
    }
    const novus = bytes.get('Novus') ?? 0
    if (novus > 0 && total > 0) {
      const biggestOther = Math.max(
        0,
        ...[...bytes].filter(([l]) => l !== 'Novus').map(([, b]) => b),
      )
      repos[key] = {
        share: Math.round((novus / total) * 1000) / 1000,
        bytes: novus,
        dominant: novus > biggestOther,
      }
    }
  }
  return { scanned, repos, checked }
}

console.log('Syncing Novus share')
try {
  const { scanned, repos, checked } = await run(await readPrevious())
  const file: NovusShareFile = { generatedAt: new Date().toISOString(), repos, checked }
  await mkdir(fileURLToPath(new URL('../src/data/', import.meta.url)), { recursive: true })
  await writeFile(outFile, JSON.stringify(file, null, 2) + '\n')
  console.log(
    `  scanned ${scanned} changed repos (${Object.keys(checked).length} tracked), ${Object.keys(repos).length} use Novus: ` +
      Object.entries(repos)
        .map(
          ([k, v]) =>
            `${k.split('/')[1]} ${Math.round(v.share * 100)}%${v.dominant ? ' (main language)' : ''}`,
        )
        .join(', '),
  )
} catch (err) {
  const kept = await readFile(outFile, 'utf8').then(
    () => true,
    () => false,
  )
  console.warn(
    `  skipped, ${kept ? 'keeping the existing snapshot' : 'no snapshot yet'} (${(err as Error).message})` +
      (token ? '' : '. Set GITHUB_TOKEN to avoid the rate limit.'),
  )
}
