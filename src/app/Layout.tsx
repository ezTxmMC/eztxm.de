import { Outlet, ScrollRestoration, useLocation } from 'react-router'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { ScrollReveal } from '@/components/ScrollReveal'

export function Layout() {
  const { pathname } = useLocation()
  // Every page fades in when you navigate. The docs share one key, so moving between their pages
  // keeps the sidebar and its scroll position (the page itself animates in DocPage).
  const pageKey = pathname.startsWith('/docs') ? 'docs' : pathname

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-on-accent"
      >
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1} className="outline-none">
        <div key={pageKey} className="page-in">
          <Outlet />
        </div>
      </main>
      <Footer />
      <ScrollReveal />
      <ScrollRestoration />
    </>
  )
}
