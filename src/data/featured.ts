import type { FeaturedConfig } from '@/lib/siteConfig'

/** docs, site and archived are optional here; defaults.ts fills them in. */
type FeaturedProject = Pick<FeaturedConfig, 'repo' | 'title' | 'summary' | 'language'> &
  Partial<Pick<FeaturedConfig, 'docs' | 'site' | 'archived'>>

// The flagship apps (Lumen, Quorum, Volt Launcher) have their own pages and are not repeated here.
export const featured: FeaturedProject[] = [
  {
    repo: 'ezTxmMC/novus',
    title: 'Novus',
    summary:
      'A self-hosting programming language that compiles to portable C. It combines the best of Java, Go and Kotlin, and ships one native binary.',
    language: 'C',
    docs: '/docs/novus/getting-started',
  },
  {
    repo: 'ezTxmMC/blatt',
    title: 'Blatt',
    summary:
      'HTML and CSS in pure Java. No template engine, no .html, no .css: pages are typed objects, with 94 elements and a CSS DSL.',
    language: 'Java',
    docs: '/docs/blatt/getting-started',
  },
  {
    repo: 'ezTxmMC/termex',
    title: 'Termex',
    summary: 'A terminal app for SSH and SFTP that can sync your vaults over your own server.',
    language: 'Dart',
  },
  {
    repo: 'ezTxmMC/gitonyx-client',
    title: 'Gitonyx',
    summary: 'A Git client for managing, committing and pushing your projects.',
    language: 'TypeScript',
  },
  {
    repo: 'ezTxmMC/luckprefix',
    title: 'LuckPrefix',
    summary: 'A LuckPerms add-on for tab and chat prefixes, published on Modrinth.',
    language: 'Java',
    site: 'https://modrinth.com/plugin/luckprefix',
    archived: true,
  },
]
