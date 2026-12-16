import { NOVUS_COLOR } from './novus'

/** GitHub's language colours, for the small dot next to a repo. */
const COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Java: '#b07219',
  Kotlin: '#a97bff',
  Go: '#00add8',
  Rust: '#dea584',
  C: '#7d7d7d',
  'C++': '#f34b7d',
  Dart: '#00b4ab',
  Python: '#3572a5',
  Shell: '#89e051',
  GDScript: '#355570',
  Astro: '#ff5a03',
  MDX: '#fcb32c',
  QML: '#44a51c',
  Vue: '#41b883',
  HTML: '#e34c26',
  CSS: '#663399',
  Novus: NOVUS_COLOR,
}

export function languageColor(language: string | null | undefined): string {
  return (language && COLORS[language]) || 'var(--line-strong)'
}
