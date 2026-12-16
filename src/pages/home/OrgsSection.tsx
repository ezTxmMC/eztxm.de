import { Link } from 'react-router'

import { OrgLogo } from '@/components/OrgLogo'
import { SectionHead } from '@/components/SectionHead'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import { hostOf } from '@/lib/format'

export function OrgsSection() {
  const { orgs } = useSiteConfig()
  return (
    <section className="wrap" aria-labelledby="orgs-title">
      <SectionHead title="Teams I build with" id="orgs-title">
        Communities, studios and open source groups. Most of the bigger projects live here.
      </SectionHead>

      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {orgs.map((org) => (
          <li key={org.login} className="flex flex-col gap-3 border-t border-line pt-5">
            <div className="flex items-center gap-3">
              <OrgLogo
                key={org.logo}
                src={org.logo}
                name={org.name}
                className="size-12 rounded-lg"
              />
              <h3 className="text-xl font-bold">{org.name}</h3>
            </div>
            <p className="text-[0.98rem] text-muted">{org.summary}</p>
            <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-1 text-[0.95rem]">
              <a className="link" href={org.site} target="_blank" rel="noopener noreferrer">
                {hostOf(org.site)}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {org.browsable && (
                <Link className="link" to={`/org/${org.login}`}>
                  Repositories
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
