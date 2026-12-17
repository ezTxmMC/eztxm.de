import { Link } from 'react-router'

import { Icon } from '@/components/Icon'
import { Seo } from '@/components/Seo'
import { docPath, docProducts, groupPages } from '@/content/docs/manifest'

import { DocsSearch } from './DocsSearch'

export function Component() {
  return (
    <div>
      <Seo
        title="Docs"
        path="/docs"
        description="Documentation for Quorum, Volt Launcher, Blatt and Novus: install guides, command lines, APIs and language tours."
      />

      <header className="mb-12 max-w-2xl space-y-5">
        <h1 className="text-[clamp(2.5rem,1.4rem+4.5vw,4.75rem)] font-extrabold leading-[0.98] tracking-tight">
          Docs
        </h1>
        <p className="lede">
          Guides for the apps, libraries and languages I build. Search everything, or pick a product
          to start.
        </p>
        <DocsSearch placeholder="Search all docs: install, CLI, bridge…" />
      </header>

      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {docProducts.map((product) => {
          const first = product.pages[0]
          const groups = groupPages(product.pages)
          return (
            <li key={product.id} data-app={product.id} className="flex">
              <article className="lift relative flex w-full flex-col gap-4 rounded-2xl border border-line bg-surface/60 p-6 transition-colors hover:border-app">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight">
                    <Link
                      to={docPath(product.id, first?.slug ?? '')}
                      className="after:absolute after:inset-0 after:rounded-2xl"
                    >
                      {product.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-muted">{product.tagline}</p>
                </div>

                <p className="text-sm text-muted">
                  {product.pages.length} {product.pages.length === 1 ? 'page' : 'pages'}
                  {groups.length > 1 && groups[0]?.group ? ` in ${groups.length} sections` : ''}
                </p>

                {groups.length > 1 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label={`${product.name} sections`}>
                    {groups.map((g) => (
                      <li key={g.group} className="chip">
                        {g.group}
                      </li>
                    ))}
                  </ul>
                )}

                <ul className="mt-auto space-y-1.5 border-t border-line pt-4 text-[0.95rem]">
                  {product.pages.slice(0, 3).map((page) => (
                    <li key={page.slug} className="relative z-10">
                      <Link className="link" to={docPath(product.id, page.slug)}>
                        {page.title}
                      </Link>
                    </li>
                  ))}
                  {product.pages.length > 3 && (
                    <li className="text-muted">and {product.pages.length - 3} more</li>
                  )}
                </ul>

                <p className="relative z-10 flex items-center gap-2 text-[0.95rem] font-medium">
                  <Icon name="book" size={16} />
                  <Link className="link" to={docPath(product.id, first?.slug ?? '')}>
                    Start reading
                  </Link>
                </p>
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
