// Runs after `vite build`. Writes one HTML file per public route with its own
// title, description, canonical and Open Graph tags, so crawlers and link previews
// see them without running JavaScript. nginx serves dist/<route>/index.html via
// `try_files $uri $uri/index.html`. Also writes sitemap.xml.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { docProducts } from '../src/content/docs/manifest.ts'

const SITE = 'https://eztxm.de'
const dist = join(import.meta.dirname, '..', 'dist')
const template = readFileSync(join(dist, 'index.html'), 'utf8')

interface Page {
  path: string
  title: string
  description: string
  lang?: string
}

const pages: Page[] = [
  {
    path: '/projects',
    title: 'Projects',
    description:
      'Everything Tom (ezTxmMC) builds in the open: tools, libraries, apps and servers, pulled live from GitHub.',
  },
  {
    path: '/about',
    title: 'About',
    description:
      'Tom (ezTxmMC): fullstack developer and infrastructure engineer from Germany, in training as an IT specialist for application development.',
  },
  {
    path: '/novus',
    title: 'Novus: a language that compiles itself',
    description:
      'Novus is a self-hosting language that compiles to portable C, builds native desktop and mobile apps, and talks to hardware.',
  },
  {
    path: '/novus/benchmarks',
    title: 'Novus benchmarks',
    description:
      '27 workloads across 6 categories: Novus against C++, Rust, Go, Crystal, Java, Node.js and Python.',
  },
  {
    path: '/quorum',
    title: 'Quorum',
    description: 'Quorum by ezTxmMC. Free download, docs and source.',
  },
  {
    path: '/volt-launcher',
    title: 'Volt Launcher',
    description: 'Volt Launcher by ezTxmMC. Free download, docs and source.',
  },
  {
    path: '/docs',
    title: 'Documentation',
    description: 'Guides for Quorum, Blatt, Novus and more.',
  },
  {
    path: '/imprint',
    title: 'Impressum',
    description: 'Impressum und rechtliche Angaben.',
    lang: 'de',
  },
  ...docProducts.flatMap((p) =>
    p.pages.map((d) => ({
      path: `/docs/${p.id}/${d.slug}`,
      title: `${d.title} · ${p.name}`,
      description: d.description,
    })),
  ),
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function render(page: Page): string {
  const title = `${page.title} · ezTxmMC`
  const url = `${SITE}${page.path}`
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(page.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
      `$1${esc(page.description)}$2`,
    )
  html = html.replace('</head>', `    <meta property="og:url" content="${url}" />\n  </head>`)
  if (page.lang) html = html.replace('<html lang="en"', `<html lang="${page.lang}"`)
  return html
}

for (const page of pages) {
  const dir = join(dist, page.path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), render(page))
}

const urls = ['/', ...pages.map((p) => p.path)]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u === '/' ? '' : u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
console.log(`prerendered ${pages.length} pages + sitemap.xml`)
