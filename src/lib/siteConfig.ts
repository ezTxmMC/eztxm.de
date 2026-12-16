// The editable part of the site (teams, featured projects, links, profile, stack).
//
// Shared by the browser and by server/ (which runs this file directly with Node's type
// stripping), so keep it dependency-free and erasable-TypeScript only.
//
// parseSiteConfig() is the single gate: the server runs it before saving, and the browser
// runs it on whatever the API returns. Anything that doesn't pass is rejected, which also
// keeps `javascript:` and other odd URLs out of every href on the site.

export const SOCIAL_IDS = [
  'github',
  'youtube',
  'twitch',
  'discord',
  'x',
  'bluesky',
  'instagram',
] as const
export type SocialId = (typeof SOCIAL_IDS)[number]

export interface OrgConfig {
  /** GitHub login. */
  login: string
  name: string
  summary: string
  site: string
  /** A path on this site ("/img/orgs/x.png") or an https URL. May be empty. */
  logo: string
  /** Has public repositories worth listing on /org/:login and on the Projects page. */
  browsable: boolean
}

export interface FeaturedConfig {
  /** owner/name on GitHub. */
  repo: string
  title: string
  summary: string
  language: string
  /** An in-site path such as "/docs/novus/getting-started". May be empty. */
  docs: string
  site: string
  archived: boolean
}

export interface SocialConfig {
  id: SocialId
  label: string
  href: string
}

export interface ProfileConfig {
  name: string
  role: string
  location: string
  training: string
  email: string
}

export interface StackGroup {
  name: string
  items: string[]
}

export interface SiteConfig {
  version: 1
  profile: ProfileConfig
  orgs: OrgConfig[]
  featured: FeaturedConfig[]
  socials: SocialConfig[]
  stack: { groups: StackGroup[]; learning: string[] }
}

export const LIMITS = {
  orgs: 40,
  featured: 30,
  socials: 14,
  groups: 8,
  itemsPerGroup: 30,
  learning: 12,
} as const

export type ParseResult = { ok: true; value: SiteConfig } | { ok: false; errors: string[] }

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

class Collector {
  errors: string[] = []

  text(
    value: unknown,
    { min = 0, max, label }: { min?: number; max: number; label: string },
  ): string {
    if (typeof value !== 'string') {
      this.errors.push(`${label}: must be text`)
      return ''
    }
    const v = value.trim()
    if (v.length < min) this.errors.push(`${label}: can't be empty`)
    if (v.length > max) this.errors.push(`${label}: at most ${max} characters`)
    // Control characters have no business in any of these fields.
    // eslint-disable-next-line no-control-regex
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)) {
      this.errors.push(`${label}: contains control characters`)
    }
    return v
  }

  bool(value: unknown, label: string): boolean {
    if (typeof value !== 'boolean') {
      this.errors.push(`${label}: must be true or false`)
      return false
    }
    return value
  }

  /** https URL, or empty when allowed. */
  url(value: unknown, label: string, { optional = false }: { optional?: boolean } = {}): string {
    const v = this.text(value, { max: 300, label })
    if (!v) {
      if (!optional) this.errors.push(`${label}: can't be empty`)
      return ''
    }
    try {
      const u = new URL(v)
      if (u.protocol !== 'https:') throw new Error('protocol')
      if (u.username || u.password) throw new Error('credentials')
    } catch {
      this.errors.push(`${label}: must be a full https:// address`)
    }
    return v
  }

  /** A path inside this site, such as "/docs/novus". */
  sitePath(value: unknown, label: string): string {
    const v = this.text(value, { max: 200, label })
    if (v && !/^\/(?!\/)[\w\-./#?=&%]*$/.test(v)) {
      this.errors.push(`${label}: must be a path on this site that starts with a single /`)
    }
    return v
  }

  /** A site path or an https URL (images). */
  pathOrUrl(value: unknown, label: string): string {
    const v = this.text(value, { max: 300, label })
    if (!v) return ''
    if (v.startsWith('/')) return this.sitePath(v, label)
    return this.url(v, label, { optional: true })
  }

  list(value: unknown, max: number, label: string): unknown[] {
    if (!Array.isArray(value)) {
      this.errors.push(`${label}: must be a list`)
      return []
    }
    if (value.length > max) {
      this.errors.push(`${label}: at most ${max} entries`)
      return value.slice(0, max)
    }
    return value
  }
}

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/

export function parseSiteConfig(input: unknown): ParseResult {
  const c = new Collector()
  if (!isObj(input)) return { ok: false, errors: ['The config must be an object'] }
  if (input.version !== 1) c.errors.push('version: must be 1')

  const p = isObj(input.profile) ? input.profile : {}
  if (!isObj(input.profile)) c.errors.push('profile: missing')
  const profile: ProfileConfig = {
    name: c.text(p.name, { min: 1, max: 40, label: 'Profile name' }),
    role: c.text(p.role, { min: 1, max: 100, label: 'Profile role' }),
    location: c.text(p.location, { min: 1, max: 60, label: 'Location' }),
    training: c.text(p.training, { min: 1, max: 160, label: 'Current status' }),
    email: c.text(p.email, { min: 1, max: 100, label: 'Email' }),
  }
  if (profile.email && !EMAIL.test(profile.email)) c.errors.push('Email: not a valid address')

  const orgs = c.list(input.orgs, LIMITS.orgs, 'Teams').map((raw, i): OrgConfig => {
    const o = isObj(raw) ? raw : {}
    const n = `Team ${i + 1}`
    const login = c.text(o.login, { min: 1, max: 39, label: `${n} GitHub login` })
    if (login && !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(login)) {
      c.errors.push(`${n} GitHub login: letters, digits and single dashes only`)
    }
    return {
      login,
      name: c.text(o.name, { min: 1, max: 60, label: `${n} name` }),
      summary: c.text(o.summary, { max: 400, label: `${n} summary` }),
      site: c.url(o.site, `${n} website`, { optional: true }),
      logo: c.pathOrUrl(o.logo, `${n} logo`),
      browsable: c.bool(o.browsable, `${n} “show repositories”`),
    }
  })
  const seenLogins = new Set<string>()
  for (const o of orgs) {
    const k = o.login.toLowerCase()
    if (k && seenLogins.has(k)) c.errors.push(`Teams: "${o.login}" appears twice`)
    seenLogins.add(k)
  }

  const featured = c
    .list(input.featured, LIMITS.featured, 'Projects')
    .map((raw, i): FeaturedConfig => {
      const f = isObj(raw) ? raw : {}
      const n = `Project ${i + 1}`
      const repo = c.text(f.repo, { min: 1, max: 100, label: `${n} repository` })
      if (repo && !/^[\w.-]+\/[\w.-]+$/.test(repo)) c.errors.push(`${n} repository: use owner/name`)
      return {
        repo,
        title: c.text(f.title, { min: 1, max: 60, label: `${n} title` }),
        summary: c.text(f.summary, { max: 400, label: `${n} summary` }),
        language: c.text(f.language, { max: 30, label: `${n} language` }),
        docs: c.sitePath(f.docs ?? '', `${n} docs path`),
        site: c.url(f.site ?? '', `${n} link`, { optional: true }),
        archived: c.bool(f.archived ?? false, `${n} “archived”`),
      }
    })

  const socials = c.list(input.socials, LIMITS.socials, 'Links').map((raw, i): SocialConfig => {
    const s = isObj(raw) ? raw : {}
    const n = `Link ${i + 1}`
    const id = s.id as SocialId
    if (!SOCIAL_IDS.includes(id)) c.errors.push(`${n}: unknown network`)
    return {
      id: SOCIAL_IDS.includes(id) ? id : 'github',
      label: c.text(s.label, { min: 1, max: 30, label: `${n} label` }),
      href: c.url(s.href, `${n} address`),
    }
  })

  const st = isObj(input.stack) ? input.stack : {}
  if (!isObj(input.stack)) c.errors.push('Stack: missing')
  const groups = c.list(st.groups, LIMITS.groups, 'Stack groups').map((raw, i): StackGroup => {
    const g = isObj(raw) ? raw : {}
    const n = `Stack group ${i + 1}`
    return {
      name: c.text(g.name, { min: 1, max: 40, label: `${n} name` }),
      items: c
        .list(g.items, LIMITS.itemsPerGroup, `${n} items`)
        .map((it) => c.text(it, { min: 1, max: 40, label: `${n} item` })),
    }
  })
  const learning = c
    .list(st.learning, LIMITS.learning, 'Learning list')
    .map((it) => c.text(it, { min: 1, max: 60, label: 'Learning item' }))

  if (c.errors.length > 0) return { ok: false, errors: [...new Set(c.errors)] }
  return {
    ok: true,
    value: { version: 1, profile, orgs, featured, socials, stack: { groups, learning } },
  }
}
