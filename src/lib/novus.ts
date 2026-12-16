import snapshot from '@/data/novus-share.json'

/** GitHub doesn't know Novus, so its colour is ours. */
export const NOVUS_COLOR = '#8b5cf6'

interface Entry {
  share: number
  bytes: number
  /** Novus is the repo's largest language. */
  dominant: boolean
}

const repos = snapshot.repos as Record<string, Entry>

/** Share (0..1) of a repo's source code that is Novus, or null when it doesn't use Novus. */
export function novusShare(fullName: string): number | null {
  return repos[fullName.toLowerCase()]?.share ?? null
}

/** True when Novus is the repo's largest language, which GitHub can't tell us. */
export function isNovusMain(fullName: string): boolean {
  return repos[fullName.toLowerCase()]?.dominant === true
}

/** The language to show for a repo: Novus where it wins, otherwise what GitHub says. */
export function effectiveLanguage(
  fullName: string,
  language: string | null | undefined,
): string | null | undefined {
  return isNovusMain(fullName) ? 'Novus' : language
}
