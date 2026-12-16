import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'

/** Catches render errors and stale-chunk failures after a new deploy. */
export function RouteError() {
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : null
  const message = error instanceof Error ? error.message : ''
  const staleChunk =
    /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(message)

  return (
    <>
      <Header />
      <main id="content" className="wrap py-24 md:py-32">
        <h1 className="text-3xl font-bold md:text-4xl">
          {status === 404
            ? 'This page doesn’t exist.'
            : staleChunk
              ? 'This page has been updated.'
              : 'Something went wrong.'}
        </h1>
        <p className="lede mt-3">
          {staleChunk
            ? 'A new version of the site was published while you were browsing. Reload to get it.'
            : 'The page failed to load. Reloading usually fixes it. If it keeps happening, please let me know.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <Link to="/" className="btn">
            Go home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
