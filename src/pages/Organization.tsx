import { Link, useParams } from 'react-router'

import { ErrorState } from '@/components/ErrorState'
import { OrgLogo } from '@/components/OrgLogo'
import { RepoRow, RepoRowSkeleton } from '@/components/RepoParts'
import { Seo } from '@/components/Seo'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import { useOrg, useOrgMembers, useOrgRepos } from '@/hooks/useGithub'
import { hostOf } from '@/lib/format'

export function Component() {
  const { org = '' } = useParams()
  const known = useSiteConfig().orgs.find((o) => o.login.toLowerCase() === org.toLowerCase())
  const details = useOrg(org)
  const repos = useOrgRepos(org)
  const members = useOrgMembers(org)

  if (details.error) {
    return (
      <div className="wrap pb-8 pt-10 md:pt-16">
        <Seo title="Organisation" path={`/org/${org}`} />
        <ErrorState
          error={details.error}
          what={`the organisation “${org}”`}
          onRetry={() => void details.refetch()}
        />
      </div>
    )
  }

  const name = known?.name ?? details.data?.name ?? details.data?.login ?? org
  const description = known?.summary ?? details.data?.description
  const site = known?.site ?? (details.data?.blog ? normaliseUrl(details.data.blog) : null)
  const list = (repos.data ?? []).filter((r) => !r.archived)

  return (
    <div className="wrap pb-8 pt-10 md:pt-16">
      <Seo
        title={name}
        path={`/org/${org}`}
        description={description ?? `Repositories from ${name} on GitHub.`}
      />

      <p className="mb-8 text-[0.95rem]">
        <Link to="/" className="link">
          Home
        </Link>
        <span className="mx-2 text-muted" aria-hidden>
          /
        </span>
        <span className="text-muted">Teams</span>
      </p>

      <header className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-center">
        <OrgLogo
          key={known?.logo || details.data?.avatar_url}
          src={known?.logo || details.data?.avatar_url || ''}
          name={name}
          className="size-24 rounded-2xl text-3xl"
        />
        <div className="space-y-3">
          <h1 className="text-[clamp(2.25rem,1.4rem+3.5vw,4rem)] font-extrabold leading-none tracking-tight">
            {name}
          </h1>
          {description && <p className="lede !max-w-2xl">{description}</p>}
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-[0.98rem]">
            {site && (
              <a className="link" href={site} target="_blank" rel="noopener noreferrer">
                {hostOf(site)}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <a
              className="link"
              href={`https://github.com/${org}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </header>

      <section aria-labelledby="org-repos">
        <h2 id="org-repos" className="mb-3 text-2xl font-bold">
          Repositories
        </h2>
        {repos.error ? (
          <ErrorState
            error={repos.error}
            what="the repositories"
            onRetry={() => void repos.refetch()}
          />
        ) : repos.isPending ? (
          <ul className="border-t border-line">
            {Array.from({ length: 4 }, (_, i) => (
              <RepoRowSkeleton key={i} />
            ))}
          </ul>
        ) : list.length === 0 ? (
          <p className="border-t border-line py-10 text-muted">
            There are no public repositories here yet.
          </p>
        ) : (
          <ul className="border-t border-line">
            {list.map((repo) => (
              <RepoRow key={repo.id} repo={repo} />
            ))}
          </ul>
        )}
      </section>

      {(members.data?.length ?? 0) > 0 && (
        <section aria-labelledby="org-members" className="mt-16">
          <h2 id="org-members" className="mb-5 text-2xl font-bold">
            Public members
          </h2>
          <ul className="flex flex-wrap gap-3">
            {members.data?.map((m) => (
              <li key={m.login}>
                <a
                  href={m.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border border-line py-1.5 pl-1.5 pr-4 text-[0.95rem] transition-colors hover:border-fg"
                >
                  <img
                    src={`${m.avatar_url}&s=64`}
                    alt=""
                    width="32"
                    height="32"
                    loading="lazy"
                    className="size-8 rounded-full"
                  />
                  {m.login}
                  <span className="sr-only">(opens on GitHub)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function normaliseUrl(url: string) {
  return /^https?:\/\//.test(url) ? url : `https://${url}`
}
