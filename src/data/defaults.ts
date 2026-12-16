import type { SiteConfig } from '@/lib/siteConfig'

import { featured } from './featured'
import { orgs } from './orgs'
import { profile, socials } from './site'
import { learning, stack } from './stack'

/**
 * What the site shows until /admin saves something else, and whenever the API is
 * unreachable. The public site never depends on the API being up.
 */
export const defaultSiteConfig: SiteConfig = {
  version: 1,
  profile: {
    name: profile.name,
    role: profile.role,
    location: profile.location,
    training: profile.training,
    email: profile.email,
  },
  orgs: orgs.map((o) => ({ ...o })),
  featured: featured.map((f) => ({ docs: '', site: '', archived: false, ...f })),
  socials: socials.map((s) => ({ ...s })),
  stack: {
    groups: stack.map((g) => ({ name: g.name, items: [...g.items] })),
    learning: [...learning],
  },
}
