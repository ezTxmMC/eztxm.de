// Shared by the browser and by scripts/sync-releases.ts, so keep it dependency-free
// and erasable-TypeScript only.

export type Platform = 'linux' | 'windows' | 'macos'
export type Arch = 'x64' | 'arm64'
export type FileKind =
  | 'AppImage'
  | 'deb'
  | 'rpm'
  | 'flatpak'
  | 'installer'
  | 'msi'
  | 'msix'
  | 'pkg'
  | 'zip'
  | 'tarball'
  | 'dmg'
  | 'other'

export interface ReleaseFile {
  name: string
  url: string
  size: number
  platform: Platform
  arch: Arch
  kind: FileKind
  /** SHA-512 (base64) when the publisher provides one. */
  sha512?: string
}

export interface Release {
  product: string
  version: string
  date: string
  prerelease: boolean
  notes?: string
  /** Where the release lives, for "all releases". */
  pageUrl: string
  /** A SHA256SUMS-style file, if there is one. */
  checksumsUrl?: string
  files: ReleaseFile[]
}

export const PLATFORM_LABEL: Record<Platform, string> = {
  linux: 'Linux',
  windows: 'Windows',
  macos: 'macOS',
}

export const ARCH_LABEL: Record<Arch, string> = { x64: 'x64', arm64: 'ARM64' }

export const KIND_LABEL: Record<FileKind, string> = {
  AppImage: 'AppImage',
  deb: '.deb package',
  rpm: '.rpm package',
  flatpak: 'Flatpak',
  installer: 'Installer',
  msi: 'MSI installer',
  msix: 'MSIX package',
  pkg: 'macOS installer (.pkg)',
  zip: 'ZIP archive',
  tarball: 'tar.gz archive',
  dmg: 'Disk image',
  other: 'File',
}

export function kindOf(name: string): FileKind {
  const n = name.toLowerCase()
  if (n.endsWith('.appimage')) return 'AppImage'
  if (n.endsWith('.deb')) return 'deb'
  if (n.endsWith('.rpm')) return 'rpm'
  if (n.endsWith('.flatpak')) return 'flatpak'
  if (n.endsWith('.dmg')) return 'dmg'
  if (n.endsWith('.zip')) return 'zip'
  if (n.endsWith('.tar.gz') || n.endsWith('.tgz')) return 'tarball'
  if (n.endsWith('.msi')) return 'msi'
  if (n.endsWith('.msix')) return 'msix'
  if (n.endsWith('.pkg')) return 'pkg'
  if (n.endsWith('.exe')) return 'installer'
  return 'other'
}

export function platformOf(name: string): Platform | null {
  const n = name.toLowerCase()
  if (/(linux|\.appimage|\.deb|\.rpm|\.flatpak)/.test(n)) return 'linux'
  // "darwin" contains "win", so macOS has to be checked first.
  if (/(mac|darwin|\.dmg|\.pkg)/.test(n)) return 'macos'
  if (/(win|\.exe|\.msi)/.test(n)) return 'windows'
  return null
}

export function archOf(name: string): Arch {
  return /(arm64|aarch64)/i.test(name) ? 'arm64' : 'x64'
}

/** Sort order inside a platform: the installer people want first. */
const KIND_ORDER: FileKind[] = [
  'installer',
  'msi',
  'msix',
  'dmg',
  'pkg',
  'AppImage',
  'deb',
  'rpm',
  'flatpak',
  'zip',
  'tarball',
  'other',
]

export function sortFiles(files: ReleaseFile[]): ReleaseFile[] {
  const platforms: Platform[] = ['linux', 'windows', 'macos']
  const arches: Arch[] = ['x64', 'arm64']
  return [...files].sort(
    (a, b) =>
      platforms.indexOf(a.platform) - platforms.indexOf(b.platform) ||
      arches.indexOf(a.arch) - arches.indexOf(b.arch) ||
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
  )
}

// ---- Lumen: the manifest its own updater reads (cdn.eztxm.de) ----------------

interface LumenManifest {
  version: string
  releaseDate: string
  notes?: string
  platforms: Record<string, { files: { name: string; size: number; sha512?: string }[] }>
}

const LUMEN_CDN = 'https://cdn.eztxm.de/download/lumen-ide/version'

export const LUMEN_MANIFEST_URL = `${LUMEN_CDN}/latest/latest.json`

const LUMEN_PLATFORMS: Record<string, { platform: Platform; arch: Arch }> = {
  linux_amd64: { platform: 'linux', arch: 'x64' },
  linux_aarch64: { platform: 'linux', arch: 'arm64' },
  macos_arm64: { platform: 'macos', arch: 'arm64' },
  windows_x86_64: { platform: 'windows', arch: 'x64' },
  windows_arm64: { platform: 'windows', arch: 'arm64' },
}

export function normalizeLumen(m: LumenManifest): Release {
  const files: ReleaseFile[] = []
  for (const [key, entry] of Object.entries(m.platforms)) {
    const target = LUMEN_PLATFORMS[key]
    if (!target) continue
    for (const f of entry.files) {
      files.push({
        name: f.name,
        // The versioned path stays put when `latest/` moves on.
        url: `${LUMEN_CDN}/${m.version}/${key}/${f.name}`,
        size: f.size,
        kind: kindOf(f.name),
        sha512: f.sha512,
        ...target,
      })
    }
  }
  return {
    product: 'lumen',
    version: m.version,
    date: m.releaseDate,
    prerelease: false,
    notes: m.notes,
    pageUrl: 'https://github.com/ezTxmMC/lumen-ide',
    files: sortFiles(files),
  }
}

// ---- Quorum: GitHub releases -------------------------------------------------

export interface GitHubRelease {
  tag_name: string
  name: string | null
  draft: boolean
  prerelease: boolean
  published_at: string
  html_url: string
  body: string | null
  assets: { name: string; size: number; browser_download_url: string }[]
}

export function normalizeGithubRelease(product: string, r: GitHubRelease): Release {
  const files: ReleaseFile[] = []
  let checksumsUrl: string | undefined
  for (const a of r.assets) {
    if (/sha(256|512)sums?/i.test(a.name)) {
      checksumsUrl = a.browser_download_url
      continue
    }
    const platform = platformOf(a.name)
    if (!platform) continue
    const kind = kindOf(a.name)
    // Anything that is not an installer or archive (the Quorum relay binary) is not an app download.
    if (kind === 'other') continue
    files.push({
      name: a.name,
      url: a.browser_download_url,
      size: a.size,
      platform,
      arch: archOf(a.name),
      kind,
    })
  }
  return {
    product,
    version: r.tag_name,
    date: r.published_at,
    prerelease: r.prerelease,
    pageUrl: r.html_url,
    checksumsUrl,
    files: sortFiles(files),
  }
}

// ---- Release channels ----------------------------------------------------------

/** Best first: a real release beats a beta, which beats an alpha, a pre-alpha and a dev build. */
export type Channel = 'release' | 'beta' | 'alpha' | 'pre-alpha' | 'dev'

export const CHANNELS: Channel[] = ['release', 'beta', 'alpha', 'pre-alpha', 'dev']

export const CHANNEL_LABEL: Record<Channel, string> = {
  release: 'Release',
  beta: 'Beta',
  alpha: 'Alpha',
  'pre-alpha': 'Pre-alpha',
  dev: 'Dev build',
}

/**
 * The channel of a release, read from its tag (v0.1.0-pre.alpha.11, 1.0.0-dev.673591b7).
 * "release" in the tag ("1.0.0-release.1") is a real release. A pre-release without any such
 * word counts as beta, a final one as a release.
 */
export function channelOf(tag: string, prerelease: boolean): Channel {
  const t = tag.toLowerCase()
  if (/(^|[^a-z])dev(el)?([^a-z]|$)|nightly|snapshot/.test(t)) return 'dev'
  if (/pre[-._]?alpha/.test(t)) return 'pre-alpha'
  if (/alpha/.test(t)) return 'alpha'
  if (/beta|(^|[^a-z])rc([^a-z]|$)/.test(t)) return 'beta'
  if (/(^|[^a-z])release([^a-z]|$)/.test(t)) return 'release'
  return prerelease ? 'beta' : 'release'
}

/**
 * The release to offer: the best channel wins, even when a worse one is newer, and the newest
 * of that channel is taken. GitHub lists releases newest first, so the first match is the newest.
 */
export function pickLatest(releases: GitHubRelease[]): GitHubRelease | undefined {
  let best: GitHubRelease | undefined
  let bestRank = Infinity
  for (const r of releases) {
    if (r.draft) continue
    const rank = CHANNELS.indexOf(channelOf(r.tag_name, r.prerelease))
    if (rank < bestRank) {
      best = r
      bestRank = rank
    }
  }
  return best
}

/** Same as pickLatest; kept so callers that ask for "stable" read naturally. */
export const pickLatestStable = pickLatest
