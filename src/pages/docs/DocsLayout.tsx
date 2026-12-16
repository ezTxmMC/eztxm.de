import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'

import { docPath, docProducts } from '@/content/docs/manifest'

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Documentation" className="space-y-7">
      {docProducts.map((product) => (
        <div key={product.id}>
          <h2 className="mb-2 px-3 text-base font-bold">{product.name}</h2>
          <ul className="space-y-0.5 border-l border-line">
            {product.pages.map((page) => (
              <li key={page.slug}>
                <NavLink
                  to={docPath(product.id, page.slug)}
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
        </div>
      ))}
    </nav>
  )
}

export function Component() {
  const { pathname } = useLocation()
  const details = useRef<HTMLDetailsElement>(null)
  // The index already lists every page, so it doesn't need the sidebar next to it.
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
    <div className="wrap grid gap-x-12 pb-8 pt-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:pt-12">
      <details
        ref={details}
        className="mb-8 rounded-xl border border-line bg-surface lg:hidden [&[open]>summary]:border-b"
      >
        <summary className="cursor-pointer border-line px-4 py-3 font-semibold">
          Browse the docs
        </summary>
        <div className="p-3">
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
