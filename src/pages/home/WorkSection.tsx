import { Link } from 'react-router'

import { RepoLanguage, Stars } from '@/components/RepoParts'
import { SectionHead } from '@/components/SectionHead'
import { useAllRepos } from '@/hooks/useGithub'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import { timeAgo } from '@/lib/format'

export function WorkSection() {
  const { featured } = useSiteConfig()
  const { repos } = useAllRepos()
  const live = new Map(repos.map((r) => [r.full_name.toLowerCase(), r]))

  return (
    <section className="wrap" aria-labelledby="work-title">
      <SectionHead
        title="More I’ve built"
        id="work-title"
        action={
          <Link to="/projects" className="link text-[0.98rem]">
            All projects
          </Link>
        }
      >
        A language, a launcher, a Git client. Mostly tools I wanted to exist.
      </SectionHead>

      <ul className="border-b border-line">
        {featured.map((p) => {
          const repo = live.get(p.repo.toLowerCase())
          return (
            <li
              key={p.repo}
              className="group relative grid gap-3 border-t border-line py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-10"
            >
              <h3 className="text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] font-bold leading-none tracking-tight">
                <a
                  href={`https://github.com/${p.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="after:absolute after:inset-0"
                >
                  <span className="mark">{p.title}</span>
                  <span className="sr-only"> (opens on GitHub)</span>
                </a>
              </h3>
              <div className="space-y-3">
                <p className="max-w-xl text-[1.02rem] text-muted">{p.summary}</p>
                <p className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <RepoLanguage repo={p.repo} language={repo?.language ?? p.language} />
                  {repo && <Stars count={repo.stargazers_count} />}
                  {(repo?.archived ?? p.archived) && (
                    <span className="chip !py-0 text-xs">Archived</span>
                  )}
                  {repo && (
                    <span className="whitespace-nowrap">Pushed {timeAgo(repo.pushed_at)}</span>
                  )}
                  {p.docs && (
                    <Link to={p.docs} className="link font-medium">
                      Docs
                    </Link>
                  )}
                  {p.site && (
                    <a
                      className="link font-medium"
                      href={p.site}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get it
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
