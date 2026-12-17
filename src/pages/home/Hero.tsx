import { Link } from 'react-router'

import { AvatarSticker } from '@/components/AvatarSticker'
import { RepoLanguage } from '@/components/RepoParts'
import { RevealEmail } from '@/components/RevealEmail'
import { profile } from '@/data/site'
import { useAllRepos } from '@/hooks/useGithub'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import { timeAgo } from '@/lib/format'

function LatestPushes() {
  const { repos, pending, error } = useAllRepos()
  const latest = repos.filter((r) => !r.fork && !r.archived).slice(0, 5)

  return (
    <section
      aria-labelledby="latest-pushes"
      className="hero-in rounded-2xl border border-line bg-surface/70 p-5 sm:p-6"
      style={{ '--i': 5 } as React.CSSProperties}
    >
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="latest-pushes" className="text-base font-bold">
          Latest pushes
        </h2>
        <p className="text-sm text-muted">Live from GitHub</p>
      </div>

      {pending && (
        <ul className="space-y-1" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="flex items-center justify-between gap-4 py-2.5">
              <span className="skeleton h-5 w-40" />
              <span className="skeleton h-4 w-20" />
            </li>
          ))}
        </ul>
      )}

      {!pending && error && latest.length === 0 && (
        <p className="py-3 text-[0.95rem] text-muted">
          GitHub isn’t answering right now.{' '}
          <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">
            See the latest work on GitHub
          </a>
          .
        </p>
      )}

      {latest.length > 0 && (
        <ul className="divide-y divide-line">
          {latest.map((repo) => (
            <li key={repo.id}>
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-4 py-2.5"
              >
                <span className="min-w-0 truncate font-semibold">
                  <span className="font-medium text-muted">
                    {repo.owner.login.toLowerCase() === 'eztxmmc' ? '' : `${repo.owner.login}/`}
                  </span>
                  <span className="mark">{repo.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-4 text-sm text-muted">
                  <span className="hidden items-center gap-3 sm:inline-flex">
                    <RepoLanguage repo={repo.full_name} language={repo.language} />
                  </span>
                  <span className="w-24 text-right">{timeAgo(repo.pushed_at)}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function Hero() {
  const me = useSiteConfig().profile
  const step = (i: number) => ({ '--i': i }) as React.CSSProperties

  return (
    <section className="wrap pb-20 pt-8 md:pb-28 md:pt-14" aria-labelledby="hero-title">
      <div className="relative">
        <AvatarSticker className="sticker-in mb-6 size-32 rotate-[-6deg] sm:size-40 lg:absolute lg:-top-8 lg:right-0 lg:mb-0 lg:size-64" />
        <h1 id="hero-title" className="wordmark hero-in" style={step(0)}>
          <span className="sr-only">Tom, also known as </span>
          {profile.handle}
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 md:mt-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="space-y-8">
          <p className="lede hero-in" style={step(2)}>
            <strong>
              {me.name}, {me.role.toLowerCase()} from {me.location}.
            </strong>{' '}
            I build desktop apps, developer tools and the servers they run on. I’m currently{' '}
            {me.training}.
          </p>
          <div className="hero-in flex flex-wrap items-center gap-3" style={step(3)}>
            <Link to="/projects" className="btn btn-primary">
              See projects
            </Link>
            <Link to="/novus" className="btn">
              Explore Novus
            </Link>
            <RevealEmail
              kind="contact"
              buttonClassName="link ml-1 inline-flex items-center gap-2 text-[0.98rem]"
              linkClassName="link ml-1 text-[0.98rem]"
            />
          </div>
        </div>

        <LatestPushes />
      </div>
    </section>
  )
}
