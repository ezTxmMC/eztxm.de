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
      'Modern communication software that combines the best of Discord and TeamSpeak in one platform.',
    site: 'https://phreox.com',
    logo: '/img/orgs/phreox.png',
    browsable: false,
  },
  {
    login: 'VesperiaNET',
    name: 'Vesperia.net',
    summary: 'A modern, performant Minecraft server network.',
    site: 'https://vesperia.net',
    logo: '/img/orgs/vesperianet.png',
    browsable: false,
  },
]
