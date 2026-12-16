import type { Arch, Platform, Release, ReleaseFile } from './releases'

/** Best guess at the visitor's OS. Only used to pre-select a download. */
export function detectPlatform(): Platform | null {
  if (typeof navigator === 'undefined') return null
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const hint = `${nav.userAgentData?.platform ?? ''} ${navigator.userAgent}`.toLowerCase()
  if (/android|iphone|ipad|ipod/.test(hint)) return null
  if (/win/.test(hint)) return 'windows'
  if (/mac/.test(hint)) return 'macos'
  if (/linux|x11|cros/.test(hint)) return 'linux'
  return null
}

/** The file to offer as the one-click download for a platform. */
export function recommendedFile(release: Release, platform: Platform | null): ReleaseFile | null {
  if (!platform) return null
  const arch: Arch = platform === 'macos' ? 'arm64' : 'x64'
  const candidates = release.files.filter((f) => f.platform === platform && f.arch === arch)
  // `files` is already sorted installer-first, so the first match is the friendliest.
  return candidates[0] ?? release.files.find((f) => f.platform === platform) ?? null
}
