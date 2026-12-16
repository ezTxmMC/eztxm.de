import { GitHubError } from '@/lib/github'
import { profile } from '@/data/site'

interface Props {
  error: Error
  what: string
  onRetry?: () => void
}

/** Says what went wrong and what to do next. */
export function ErrorState({ error, what, onRetry }: Props) {
  const limited = error instanceof GitHubError && error.rateLimited
  const missing = error instanceof GitHubError && error.status === 404
  return (
    <div role="alert" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <h2 className="text-xl font-bold">
        {missing ? `We couldn’t find ${what}` : `${capitalise(what)} didn’t load`}
      </h2>
      <p className="mt-2 max-w-xl text-muted">
        {limited
          ? 'GitHub is limiting requests from your network for now. Wait a few minutes and try again, or browse everything on GitHub directly.'
          : missing
            ? 'The page you asked for doesn’t exist on GitHub, or it is private.'
            : 'GitHub didn’t answer. Check your connection and try again.'}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {onRetry && !missing && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
        <a className="btn" href={profile.github} target="_blank" rel="noopener noreferrer">
          Open GitHub profile
        </a>
      </div>
    </div>
  )
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
