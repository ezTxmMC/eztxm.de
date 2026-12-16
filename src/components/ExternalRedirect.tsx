import { useEffect } from 'react'

import { hostOf } from '@/lib/format'

/** Short links like /dc. Sends the browser on straight away; the link is the no-JS fallback. */
export function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to)
  }, [to])

  return (
    <div className="wrap py-32 text-center">
      <title>Redirecting…</title>
      <meta name="robots" content="noindex" />
      <p className="text-lg">
        Taking you to{' '}
        <a className="link font-semibold" href={to} rel="noopener noreferrer">
          {hostOf(to)}
        </a>
        …
      </p>
    </div>
  )
}
