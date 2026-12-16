import { Link } from 'react-router'

import { Seo } from '@/components/Seo'
import { docPath, docProducts } from '@/content/docs/manifest'

export function Component() {
  return (
    <div>
      <Seo
        title="Docs"
        path="/docs"
        description="Documentation for Lumen, Quorum, Blatt and Novus: install guides, command lines, APIs and language tours."
      />

      <header className="mb-12 max-w-2xl space-y-4">
        <h1 className="text-[clamp(2.5rem,1.4rem+4.5vw,4.75rem)] font-extrabold leading-[0.98] tracking-tight">
          Docs
        </h1>
        <p className="lede">
          Guides for the apps, libraries and languages I build. Pick a product to start.
        </p>
      </header>

      <div className="grid gap-x-12 gap-y-14 xl:grid-cols-2">
        {docProducts.map((product) => (
          <section
            key={product.id}
            data-app={product.id}
            aria-labelledby={`docs-${product.id}`}
            className="border-t border-line pt-6"
          >
            <h2 id={`docs-${product.id}`} className="text-3xl font-extrabold tracking-tight">
              {product.name}
            </h2>
            <p className="mt-1 text-muted">{product.tagline}</p>

            <ul className="mt-6 divide-y divide-line border-y border-line">
              {product.pages.map((page) => (
                <li key={page.slug}>
                  <Link to={docPath(product.id, page.slug)} className="group block py-3.5">
                    <span className="mark text-[1.08rem] font-semibold">{page.title}</span>
                    <span className="mt-0.5 block text-[0.95rem] text-muted">
                      {page.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-[0.95rem]">
              {product.home.external ? (
                <a
                  className="link"
                  href={product.home.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {product.home.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link className="link" to={product.home.href}>
                  {product.home.label}
                </Link>
              )}
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
