import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react'
import type { MDXProps } from 'mdx/types'
import { Link, useParams } from 'react-router'

import { Seo } from '@/components/Seo'
import { mdxComponents } from '@/components/mdxComponents'
import { docPath, findDoc } from '@/content/docs/manifest'

import { Component as NotFound } from '../NotFound'

type Mdx = ComponentType<MDXProps>

// Vite turns this into one lazy chunk per page.
const modules = import.meta.glob<{ default: Mdx }>('/src/content/docs/*/*.mdx')
const cache = new Map<string, LazyExoticComponent<Mdx>>()

function load(product: string, slug: string) {
  const key = `/src/content/docs/${product}/${slug}.mdx`
  const loader = modules[key]
  if (!loader) return null
  let component = cache.get(key)
  if (!component) {
    component = lazy(loader)
    cache.set(key, component)
  }
  return component
}

interface Heading {
  id: string
  text: string
  level: 2 | 3
}

function Body({
  Content,
  onHeadings,
}: {
  Content: LazyExoticComponent<Mdx>
  onHeadings: (h: Heading[]) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  // Runs once the lazy page has actually rendered, so the headings exist.
  useEffect(() => {
    const found = ref.current?.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]') ?? []
    onHeadings(
      [...found].map((h) => ({
        id: h.id,
        text: h.textContent ?? '',
        level: h.tagName === 'H2' ? 2 : 3,
      })),
    )
  }, [Content, onHeadings])

  return (
    <div ref={ref} className="prose-docs">
      <Content components={mdxComponents} />
    </div>
  )
}

function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (headings.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        const first = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (first) setActive(first.target.id)
      },
      { rootMargin: '-80px 0px -65% 0px' },
    )
    headings.forEach((h) => {
      const el = document.getElementById(h.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [headings])

  if (headings.length < 2) return null

  return (
    <nav aria-label="On this page" className="text-[0.9rem]">
      <h2 className="mb-3 text-sm font-bold">On this page</h2>
      <ul className="space-y-1 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? 'location' : undefined}
              className={[
                '-ml-px block border-l-2 py-1 pr-2 transition-colors',
                h.level === 3 ? 'pl-7' : 'pl-4',
                active === h.id
                  ? 'border-accent font-medium text-fg'
                  : 'border-transparent text-muted hover:text-fg',
              ].join(' ')}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Component() {
  const { product, page } = useParams()
  const doc = findDoc(product, page)
  const [headings, setHeadings] = useState<Heading[]>([])

  if (!doc || !product || !page) return <NotFound />
  const Content = load(product, page)
  if (!Content) return <NotFound />

  return (
    <div className="grid gap-x-12 xl:grid-cols-[minmax(0,1fr)_14rem]" data-app={doc.product.id}>
      <Seo
        title={`${doc.page.title} · ${doc.product.name} docs`}
        path={docPath(doc.product.id, doc.page.slug)}
        description={doc.page.description}
      />

      <article key={`${product}/${page}`} className="page-in min-w-0">
        <p className="mb-3 text-[0.95rem]">
          <Link to="/docs" className="link">
            Docs
          </Link>
          <span className="mx-2 text-muted" aria-hidden>
            /
          </span>
          <span className="text-muted">{doc.product.name}</span>
          {doc.page.group && (
            <>
              <span className="mx-2 text-muted" aria-hidden>
                /
              </span>
              <span className="text-muted">{doc.page.group}</span>
            </>
          )}
        </p>
        <h1 className="mb-4 max-w-3xl text-[clamp(2.25rem,1.4rem+3.5vw,3.75rem)] font-extrabold leading-[1.02] tracking-tight">
          {doc.page.title}
        </h1>
        <p className="lede mb-10 !text-[1.15rem]">{doc.page.description}</p>

        <Suspense
          fallback={
            <div className="max-w-2xl space-y-4" aria-busy aria-label="Loading page">
              <div className="skeleton h-5 w-full" />
              <div className="skeleton h-5 w-5/6" />
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton mt-8 h-40 w-full" />
            </div>
          }
        >
          <Body Content={Content} onHeadings={setHeadings} />
        </Suspense>

        <nav
          aria-label="Previous and next page"
          className="mt-16 grid max-w-3xl gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {doc.prev ? (
            <Link
              to={docPath(doc.product.id, doc.prev.slug)}
              className="group rounded-xl border border-line p-4 transition-colors hover:border-fg"
            >
              <span className="block text-sm text-muted">Previous</span>
              <span className="font-semibold">{doc.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {doc.next && (
            <Link
              to={docPath(doc.product.id, doc.next.slug)}
              className="group rounded-xl border border-line p-4 transition-colors hover:border-fg sm:text-right"
            >
              <span className="block text-sm text-muted">Next</span>
              <span className="font-semibold">{doc.next.title}</span>
            </Link>
          )}
        </nav>
      </article>

      <div className="hidden xl:block">
        <div className="sticky top-24">
          <Toc headings={headings} />
        </div>
      </div>
    </div>
  )
}
