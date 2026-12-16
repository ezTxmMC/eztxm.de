import { useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { ErrorState } from '@/components/ErrorState'
import { RepoRow, RepoRowSkeleton } from '@/components/RepoParts'
import { Seo } from '@/components/Seo'
import { useAllRepos } from '@/hooks/useGithub'
import type { Repo } from '@/lib/github'
import { effectiveLanguage } from '@/lib/novus'

type Sort = 'pushed' | 'stars' | 'name'

const SORTS: { value: Sort; label: string }[] = [
  { value: 'pushed', label: 'Recently pushed' },
  { value: 'stars', label: 'Most stars' },
  { value: 'name', label: 'Name' },
]

const control =
  'min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-[0.95rem] text-fg transition-colors hover:border-fg'

function sortRepos(repos: Repo[], sort: Sort) {
  const out = [...repos]
  if (sort === 'stars') out.sort((a, b) => b.stargazers_count - a.stargazers_count)
  else if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name))
  else out.sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
  return out
}

export function Component() {
  const { repos, pending, error, refetch } = useAllRepos()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const lang = params.get('lang') ?? ''
  const owner = params.get('owner') ?? ''
  const sort = (SORTS.find((s) => s.value === params.get('sort'))?.value ?? 'pushed') as Sort
  const showForks = params.get('forks') === '1'
  const showArchived = params.get('archived') === '1'

  const update = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const languages = useMemo(
    () =>
      [
        ...new Set(
          repos
            .map((r) => effectiveLanguage(r.full_name, r.language))
            .filter((l): l is string => !!l),
        ),
      ].sort(),
    [repos],
  )
  const owners = useMemo(() => [...new Set(repos.map((r) => r.owner.login))].sort(), [repos])

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const filtered = repos.filter(
      (r) =>
        (!lang || effectiveLanguage(r.full_name, r.language) === lang) &&
        (!owner || r.owner.login === owner) &&
        (showForks || !r.fork) &&
        (showArchived || !r.archived) &&
        (!needle ||
          r.name.toLowerCase().includes(needle) ||
          (r.description ?? '').toLowerCase().includes(needle) ||
          (r.topics ?? []).some((t) => t.includes(needle))),
    )
    return sortRepos(filtered, sort)
  }, [repos, q, lang, owner, sort, showForks, showArchived])

  const filtersActive = !!(q || lang || owner || showForks || showArchived)

  return (
    <div className="wrap pb-8 pt-10 md:pt-16">
      <Seo
        title="Projects"
        path="/projects"
        description="Everything Tom (ezTxmMC) builds in the open: tools, libraries, apps and servers, pulled live from GitHub."
      />

      <header className="mb-10 max-w-3xl space-y-4">
        <h1 className="text-[clamp(2.5rem,1.4rem+4.5vw,4.75rem)] font-extrabold leading-[0.98] tracking-tight">
          Everything I build in the open
        </h1>
        <p className="lede">
          {repos.length > 0
            ? `${repos.length} repositories across my account and the teams I build with, pulled live from GitHub.`
            : 'Repositories across my account and the teams I build with, pulled live from GitHub.'}
        </p>
      </header>

      <form
        role="search"
        aria-label="Filter repositories"
        className="mb-6 flex flex-wrap items-center gap-3"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          type="search"
          value={q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Search projects"
          aria-label="Search projects"
          className={`${control} min-w-0 flex-1 basis-56 placeholder:text-muted`}
        />
        <select
          value={lang}
          onChange={(e) => update('lang', e.target.value)}
          aria-label="Language"
          className={control}
        >
          <option value="">All languages</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={owner}
          onChange={(e) => update('owner', e.target.value)}
          aria-label="Owner"
          className={control}
        >
          <option value="">All owners</option>
          {owners.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => update('sort', e.target.value === 'pushed' ? '' : e.target.value)}
          aria-label="Sort by"
          className={control}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <label className="inline-flex min-h-11 items-center gap-2 text-[0.95rem] text-muted">
          <input
            type="checkbox"
            checked={showForks}
            onChange={(e) => update('forks', e.target.checked ? '1' : '')}
            className="size-4 accent-[var(--accent)]"
          />
          Forks
        </label>
        <label className="inline-flex min-h-11 items-center gap-2 text-[0.95rem] text-muted">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => update('archived', e.target.checked ? '1' : '')}
            className="size-4 accent-[var(--accent)]"
          />
          Archived
        </label>
      </form>

      <p className="mb-2 text-sm text-muted" role="status" aria-live="polite">
        {!pending && !error && `Showing ${visible.length} of ${repos.length}`}
      </p>

      {error && repos.length === 0 ? (
        <ErrorState error={error} what="the repositories" onRetry={refetch} />
      ) : pending ? (
        <ul className="border-t border-line">
          {Array.from({ length: 6 }, (_, i) => (
            <RepoRowSkeleton key={i} />
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <div className="border-t border-line py-14">
          <p className="text-lg font-semibold">No repositories match those filters.</p>
          <p className="mt-1 text-muted">Try a different search, or clear the filters.</p>
          {filtersActive && (
            <button
              type="button"
              className="btn mt-5"
              onClick={() => setParams({}, { replace: true })}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="border-t border-line">
          {visible.map((repo) => (
            <RepoRow key={repo.id} repo={repo} as="h2" showOwner={repo.owner.login !== 'ezTxmMC'} />
          ))}
        </ul>
      )}
    </div>
  )
}
