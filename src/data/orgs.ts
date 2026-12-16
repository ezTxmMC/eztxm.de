import type { OrgConfig } from '@/lib/siteConfig'

// Summaries are taken from each organisation's GitHub description or its public repos.
// Edit freely; this is the single place the site reads them from.
export const orgs: OrgConfig[] = [
  {
    login: 'Myronide',
    name: 'Myronide',
    summary:
      'Modern Linux, built from scratch: a GUI-first distribution, a desktop environment on Wayland and a multi-distro package manager. Mostly Rust.',
    site: 'https://myronide.com',
    logo: '/img/orgs/myronide.png',
    browsable: true,
  },
  {
    login: 'Phreox',
    name: 'Phreox',
    summary:
      'Modern communication software that combines the best of Discord, Yapin’ and TeamSpeak in one platform.',
    site: 'https://phreox.com',
    logo: '/img/orgs/phreox.png',
    browsable: false,
  },
  {
    login: 'CrayonSMP',
    name: 'CrayonSMP',
    summary:
      'Over the Horizon. A Minecraft SMP with its own plugins, custom world generation and documentation.',
    site: 'https://crayonsmp.com',
    logo: '/img/orgs/crayonsmp.png',
    browsable: true,
  },
  {
    login: 'VesperiaNET',
    name: 'Vesperia.net',
    summary: 'A modern, performant Minecraft server network.',
    site: 'https://vesperia.net',
    logo: '/img/orgs/vesperianet.png',
    browsable: false,
  },
  {
    login: 'ByteUnion',
    name: 'ByteUnion',
    summary: 'Coding with style. Simple, functional libraries for Java, Go and the web.',
    site: 'https://byteunion.net',
    logo: '/img/orgs/byteunion.png',
    browsable: true,
  },
  {
    login: 'NyfplexStudios',
    name: 'Nyfplex Studios',
    summary: 'A studio based in Germany.',
    site: 'https://nyfplexstudios.com',
    logo: '/img/orgs/nyfplexstudios.png',
    browsable: false,
  },
]
