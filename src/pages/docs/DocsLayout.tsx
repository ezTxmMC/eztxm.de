import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

import { docPath, docProducts, groupPages, type DocProduct } from '@/content/docs/manifest'

import { DocsSearch } from './DocsSearch'

/** The product whose page is open, read from /docs/<product>/<page>. */
function useCurrentProduct(): DocProduct | undefined {
  const { pathname } = useLocation()
  const id = pathname.split('/')[2]
  return docProducts.find((p) => p.id === id)
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const current = useCurrentProduct()

  return (
    <nav aria-label="Documentation" className="space-y-6">
      <DocsSearch onNavigate={onNavigate} />

      <div>
        <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-widest text-muted">
          Products
        </h2>
        <ul className="flex flex-wrap gap-1.5">
          {docProducts.map((p) => (
            <li key={p.id}>
              <Link
                to={docPath(p.id, p.pages[0]?.slug ?? '')}
                onClick={onNavigate}
                aria-current={p.id === current?.id ? 'page' : undefined}
                className={[
                  'inline-flex min-h-9 items-center rounded-full border px-3.5 text-[0.9rem] font-medium transition-colors',
                  p.id === current?.id
                    ? 'border-accent bg-surface-2 text-fg'
                    : 'border-line text-muted hover:border-line-strong hover:text-fg',
                ].join(' ')}
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {current && (
        <div data-app={current.id} className="space-y-1">
          <p className="px-1 text-sm text-muted">{current.tagline}</p>
          {groupPages(current.pages).map((g) => (
            <section key={g.group ?? ''} className="pt-3">
              {g.group && (
                <h3 className="mb-1 px-3 text-xs font-semibold uppercase tracking-widest text-muted">
                  {g.group}
                </h3>
              )}
              <ul className="space-y-0.5 border-l border-line">
                {g.pages.map((page) => (
                  <li key={page.slug}>
                    <NavLink
                      to={docPath(current.id, page.slug)}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        [
                          '-ml-px block border-l-2 py-1.5 pl-4 pr-2 text-[0.95rem] transition-colors',
                          isActive
                            ? 'border-accent font-semibold text-fg'
                            : 'border-transparent text-muted hover:border-line-strong hover:text-fg',
                        ].join(' ')
                      }
                    >
                      {page.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="px-1 pt-4 text-[0.9rem]">
            {current.home.external ? (
              <a
                className="link"
                href={current.home.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {current.home.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link className="link" to={current.home.href} onClick={onNavigate}>
                {current.home.label}
              </Link>
            )}
          </p>
        </div>
      )}
    </nav>
  )
}

export function Component() {
  const { pathname } = useLocation()
  const details = useRef<HTMLDetailsElement>(null)
  const current = useCurrentProduct()
  // The index shows every product with its own search, so it doesn't need the sidebar.
  const isIndex = pathname.replace(/\/$/, '') === '/docs'

  // Collapse the mobile menu after navigating.
  useEffect(() => {
    if (details.current) details.current.open = false
  }, [pathname])

  if (isIndex) {
    return (
      <div className="wrap pb-8 pt-10 md:pt-16">
        <Outlet />
      </div>
    )
  }

  return (
    <div className="wrap grid gap-x-12 pb-8 pt-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:pt-12">
      <details
        ref={details}
        className="mb-8 rounded-xl border border-line bg-surface lg:hidden [&[open]>summary]:border-b"
      >
        <summary className="cursor-pointer border-line px-4 py-3 font-semibold">
          Browse the docs{current ? ` · ${current.name}` : ''}
        </summary>
        <div className="pop-content p-3">
          <Sidebar />
        </div>
      </details>

      <div className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-8 pr-2">
          <Sidebar />
        </div>
      </div>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
