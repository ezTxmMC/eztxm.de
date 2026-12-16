import { formatNumber, timeAgo } from '@/lib/format'
import type { Repo } from '@/lib/github'
import { languageColor } from '@/lib/languages'

import { Icon } from './Icon'
import { isNovusMain, novusShare } from '@/lib/novus'

export function LanguageDot({
  language,
  title,
}: {
  language: string | null | undefined
  title?: string
}) {
  if (!language) return null
  return (
    <span className="inline-flex items-center gap-1.5" title={title}>
      <span
        aria-hidden
        className="size-2.5 rounded-full ring-1 ring-fg/15"
        style={{ background: languageColor(language) }}
      />
      {language}
    </span>
  )
}

/**
 * The language slot of a repo. GitHub doesn't know Novus, so where Novus is the largest language
 * it takes the slot (instead of "C" or "TypeScript"), and a repo that only uses a little Novus
 * gets it as an extra language. Either way it is a normal purple dot, like any other language.
 */
export function RepoLanguage({
  repo,
  language,
}: {
  repo: string
  language: string | null | undefined
}) {
  const share = novusShare(repo)
  const novus =
    share === null ? null : (
      <LanguageDot
        language="Novus"
        title={`About ${share < 0.01 ? 'less than 1' : Math.round(share * 100)}% of the code is Novus (estimated from file sizes)`}
      />
    )
  if (isNovusMain(repo)) return novus
  return (
    <>
      <LanguageDot language={language} />
      {novus}
    </>
  )
}

export function Stars({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="inline-flex items-center gap-1" title={`${count} stars`}>
      <Icon name="star" size={14} />
      {formatNumber(count)}
      <span className="sr-only">stars</span>
    </span>
  )
}

export function Forks({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="inline-flex items-center gap-1" title={`${count} forks`}>
      <Icon name="fork" size={14} />
      {formatNumber(count)}
      <span className="sr-only">forks</span>
    </span>
  )
}

/** One repository in a list. The whole row is the link. */
export function RepoRow({
  repo,
  showOwner,
  as: Heading = 'h3',
}: {
  repo: Repo
  showOwner?: boolean
  as?: 'h2' | 'h3'
}) {
  return (
    <li className="border-b border-line">
      <a
        href={repo.html_url}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid gap-2 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8"
      >
        <div className="min-w-0 space-y-1.5">
          <Heading className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xl font-bold">
            <span>
              {showOwner && <span className="font-medium text-muted">{repo.owner.login}/</span>}
              <span className="mark">{repo.name}</span>
            </span>
            {repo.fork && <span className="chip !py-0 text-xs font-medium">Fork</span>}
            {repo.archived && <span className="chip !py-0 text-xs font-medium">Archived</span>}
            <span className="sr-only">(opens on GitHub)</span>
          </Heading>
          {repo.description && (
            <p className="max-w-2xl text-[0.98rem] text-muted">{repo.description}</p>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 self-start text-sm text-muted md:justify-end md:pt-1.5">
          <RepoLanguage repo={repo.full_name} language={repo.language} />
          <Stars count={repo.stargazers_count} />
          <Forks count={repo.forks_count} />
          <span className="whitespace-nowrap">Pushed {timeAgo(repo.pushed_at)}</span>
        </p>
      </a>
    </li>
  )
}

export function RepoRowSkeleton() {
  return (
    <li className="space-y-2.5 border-b border-line py-5" aria-hidden>
      <div className="skeleton h-6 w-48" />
      <div className="skeleton h-4 w-full max-w-lg" />
    </li>
  )
}
