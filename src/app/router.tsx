import { createBrowserRouter, redirect } from 'react-router'

import { ExternalRedirect } from '@/components/ExternalRedirect'
import { docProducts } from '@/content/docs/manifest'
import { REDIRECTS, TEAMS_ENABLED } from '@/data/site'

import { Layout } from './Layout'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      { index: true, lazy: () => import('@/pages/Home') },
      { path: 'projects', lazy: () => import('@/pages/Projects') },
      { path: 'about', lazy: () => import('@/pages/About') },
      // Lumen is switched off for now: { path: 'lumen', lazy: () => import('@/pages/Lumen') },
      { path: 'quorum', lazy: () => import('@/pages/Quorum') },
      { path: 'novus', lazy: () => import('@/pages/Novus') },
      { path: 'novus/benchmarks', lazy: () => import('@/pages/NovusBenchmarks') },
      { path: 'volt-launcher', lazy: () => import('@/pages/VoltLauncher') },
      // Team pages are switched off for now (TEAMS_ENABLED in data/site.ts).
      ...(TEAMS_ENABLED ? [{ path: 'org/:org', lazy: () => import('@/pages/Organization') }] : []),
      { path: 'imprint', lazy: () => import('@/pages/Imprint') },
      { path: 'admin', lazy: () => import('@/pages/Admin') },
      {
        path: 'docs',
        lazy: () => import('@/pages/docs/DocsLayout'),
        children: [
          { index: true, lazy: () => import('@/pages/docs/DocsIndex') },
          {
            // /docs/lumen goes to its first page.
            path: ':product',
            loader: ({ params }) => {
              const product = docProducts.find((p) => p.id === params.product)
              const first = product?.pages[0]
              return first ? redirect(`/docs/${product.id}/${first.slug}`) : redirect('/docs')
            },
          },
          { path: ':product/:page', lazy: () => import('@/pages/docs/DocPage') },
        ],
      },
      // Short links such as /dc and /yt.
      ...Object.entries(REDIRECTS).map(([path, to]) => ({
        path,
        element: <ExternalRedirect to={to} />,
      })),
      { path: '*', lazy: () => import('@/pages/NotFound') },
    ],
  },
])
