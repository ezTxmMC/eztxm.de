import type { SocialId } from '@/lib/siteConfig'

export const SITE_URL = 'https://eztxm.de'

export const profile = {
  handle: 'ezTxmMC',
  name: 'Tom',
  role: 'Fullstack developer & infrastructure engineer',
  location: 'Germany',
  training: 'in training as an IT specialist for application development',
  github: 'https://github.com/ezTxmMC',
} as const

/**
 * Short links. Served client-side by the router (nginx falls back to index.html),
 * and used directly by the social links below.
 */
/**
 * Teams (organisations) are switched off for now: no section on the home page, no team pages,
 * and the project list only shows my own repositories. Set this to true to bring them back.
 */
export const TEAMS_ENABLED = false

export const REDIRECTS = {
  '/dc': 'https://discord.com/users/645244181756903426',
  '/yt': 'https://youtube.com/@eztxmmc',
  '/ttv': 'https://twitch.tv/eztxmmc',
  '/x': 'https://twitter.com/eztxmmc',
  '/bsky': 'https://bsky.app/profile/eztxm.de',
  '/lp': 'https://luckprefix.com',
  '/luckprefix': 'https://luckprefix.com',
} as const satisfies Record<string, string>

export type { SocialId }

export const socials: { id: SocialId; label: string; href: string }[] = [
  { id: 'github', label: 'GitHub', href: profile.github },
  { id: 'youtube', label: 'YouTube', href: REDIRECTS['/yt'] },
  { id: 'youtube', label: 'YouTube (VODs)', href: 'https://www.youtube.com/@ezTxmVODs' },
  { id: 'twitch', label: 'Twitch', href: REDIRECTS['/ttv'] },
  { id: 'discord', label: 'Discord', href: REDIRECTS['/dc'] },
  { id: 'bluesky', label: 'Bluesky', href: REDIRECTS['/bsky'] },
  { id: 'x', label: 'X', href: REDIRECTS['/x'] },
  { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/eztxmmc' },
]

export const nav = [
  { to: '/projects', label: 'Projects' },
  { to: '/quorum', label: 'Quorum' },
  { to: '/novus', label: 'Novus' },
  { to: '/volt-launcher', label: 'Volt Launcher' },
  { to: '/docs', label: 'Docs' },
  { to: '/about', label: 'About' },
] as const
