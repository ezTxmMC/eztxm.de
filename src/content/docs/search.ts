// Full-text search over the docs. The pages are read as raw MDX on first use, so none of
// this is loaded until someone actually searches.

import { docProducts } from './manifest'

const sources = import.meta.glob<string>('/src/content/docs/*/*.mdx', {
  query: '?raw',
  import: 'default',
})

export interface DocEntry {
  product: string
  productName: string
  slug: string
  group?: string
  title: string
  description: string
  headings: string[]
  text: string
}

export interface DocHit {
  entry: DocEntry
  snippet: string
  score: number
}

/** Markdown and JSX noise out, words and code left in. */
function plain(source: string): string {
  return source
    .replace(/^```.*$/gm, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*[|:\- ]+$/gm, ' ')
    .replace(/[#*_>|`\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

let cache: Promise<DocEntry[]> | null = null

export function loadDocsIndex(): Promise<DocEntry[]> {
  cache ??= Promise.all(
    docProducts.flatMap((product) =>
      product.pages.map(async (page): Promise<DocEntry | null> => {
        const load = sources[`/src/content/docs/${product.id}/${page.slug}.mdx`]
        if (!load) return null
        const raw = await load()
        return {
          product: product.id,
          productName: product.name,
          slug: page.slug,
          group: page.group,
          title: page.title,
          description: page.description,
          headings: [...raw.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => plain(m[1] ?? '')),
          text: plain(raw),
        }
      }),
    ),
  ).then((all) => all.filter((e): e is DocEntry => e !== null))
  return cache
}

function count(haystack: string, needle: string, cap: number): number {
  let n = 0
  let at = haystack.indexOf(needle)
  while (at !== -1 && n < cap) {
    n++
    at = haystack.indexOf(needle, at + needle.length)
  }
  return n
}

export function searchDocs(entries: DocEntry[], query: string, limit = 8): DocHit[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []

  const hits: DocHit[] = []
  for (const entry of entries) {
    const title = entry.title.toLowerCase()
    const description = entry.description.toLowerCase()
    const headings = entry.headings.join(' \n ').toLowerCase()
    const text = entry.text.toLowerCase()
    let score = 0
    let all = true
    for (const t of tokens) {
      let s = 0
      if (title.includes(t)) s += title.startsWith(t) ? 16 : 10
      if (description.includes(t)) s += 4
      if (headings.includes(t)) s += 6
      s += count(text, t, 3)
      if (s === 0) {
        all = false
        break
      }
      score += s
    }
    if (!all) continue

    const first = text.indexOf(tokens[0] ?? '')
    const start = Math.max(0, first - 45)
    const snippet =
      first === -1
        ? entry.description
        : `${start > 0 ? '…' : ''}${entry.text.slice(start, start + 140).trim()}…`
    hits.push({ entry, snippet, score })
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}
