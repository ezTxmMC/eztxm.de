// Snapshots the latest Lumen, Quorum, Volt Launcher and Novus releases into src/data/releases/*.json so the
// download pages render instantly and still work if GitHub or the CDN is unreachable.
// Runs before every build (`prebuild`). A failed fetch keeps the committed snapshot.
//
//   node scripts/sync-releases.ts      (set GITHUB_TOKEN to avoid GitHub's rate limit)

import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import {
  LUMEN_MANIFEST_URL,
  normalizeGithubRelease,
  normalizeLumen,
  pickLatest,
  pickLatestStable,
  type GitHubRelease,
  type Release,
} from '../src/lib/releases.ts'

const outDir = fileURLToPath(new URL('../src/data/releases/', import.meta.url))

// Optional: a token only lifts GitHub's 60-requests-an-hour limit. Never sent anywhere else.
const token = process.env.GITHUB_TOKEN

async function getJson<T>(url: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': 'eztxm.de-build',
  }
  if (token && new URL(url).host === 'api.github.com') headers.Authorization = `Bearer ${token}`
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return (await res.json()) as T
}

async function save(name: string, release: Release) {
  await mkdir(outDir, { recursive: true })
  await writeFile(`${outDir}${name}.json`, JSON.stringify(release, null, 2) + '\n')
  console.log(`  ${name}: ${release.version} (${release.files.length} files)`)
}

console.log('Syncing releases')

const jobs: [string, () => Promise<Release>][] = [
  ['lumen', async () => normalizeLumen(await getJson(LUMEN_MANIFEST_URL))],
  [
    'quorum',
    async () => {
      const list = await getJson<GitHubRelease[]>(
        'https://api.github.com/repos/ezTxmMC/quorum/releases?per_page=10',
      )
      const latest = pickLatest(list)
      if (!latest) throw new Error('no published release')
      return normalizeGithubRelease('quorum', latest)
    },
  ],
  [
    'novus',
    async () => {
      const list = await getJson<GitHubRelease[]>(
        'https://api.github.com/repos/ezTxmMC/novus/releases?per_page=10',
      )
      // Novus is a pre-release language for now, so the newest release of any kind counts.
      const latest = pickLatest(list)
      if (!latest) throw new Error('no published release')
      return normalizeGithubRelease('novus', latest)
    },
  ],
  [
    'volt-launcher',
    async () => {
      const list = await getJson<GitHubRelease[]>(
        'https://api.github.com/repos/ezTxmMC/volt-launcher/releases?per_page=15',
      )
      // The page offers the newest stable release; the rolling "dev" build is linked separately.
      const latest = pickLatestStable(list)
      if (!latest) throw new Error('no published release')
      return normalizeGithubRelease('volt-launcher', latest)
    },
  ],
]

for (const [name, job] of jobs) {
  try {
    await save(name, await job())
  } catch (err) {
    console.warn(`  ${name}: skipped, keeping the existing snapshot (${(err as Error).message})`)
  }
}
