// The docs sidebar and index are built from this list. Each page is the MDX file
// src/content/docs/<product>/<slug>.mdx. Add a page here and it appears everywhere.

export interface DocPage {
  slug: string
  title: string
  description: string
}

export interface DocProduct {
  id: string
  name: string
  tagline: string
  /** Where the product itself lives. */
  home: { label: string; href: string; external?: boolean }
  pages: DocPage[]
}

export const docProducts: DocProduct[] = [
  {
    id: 'lumen',
    name: 'Lumen',
    tagline: 'A lightweight, modern IDE.',
    home: { label: 'Download Lumen', href: '/lumen' },
    pages: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        description: 'Install Lumen on Linux, Windows or macOS, and build it from source.',
      },
      {
        slug: 'projects',
        title: 'Projects and build tools',
        description: 'How Lumen recognises build systems, adds dependencies and creates projects.',
      },
      {
        slug: 'editor',
        title: 'Search, terminal and files',
        description: 'Search everywhere, the integrated terminal and the file tree.',
      },
      {
        slug: 'add-ons',
        title: 'Writing add-ons',
        description: 'An add-on is a single object. Add a language in 20 lines.',
      },
      {
        slug: 'updates',
        title: 'Updates',
        description: 'How Lumen updates itself, and how to publish a release.',
      },
    ],
  },
  {
    id: 'quorum',
    name: 'Quorum',
    tagline: 'All models. One table.',
    home: { label: 'Download Quorum', href: '/quorum' },
    pages: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        description: 'Install Quorum, connect your models and build it from source.',
      },
      {
        slug: 'cli',
        title: 'Command line',
        description: 'Open chats, run the terminal UI and send one-shot prompts.',
      },
      {
        slug: 'plans',
        title: 'Plans and chat processes',
        description: 'Workspace plans, the built-in editor and chats that outlive the window.',
      },
    ],
  },
  {
    id: 'volt-launcher',
    name: 'Volt Launcher',
    tagline: 'A modern Minecraft launcher.',
    home: { label: 'Download Volt Launcher', href: '/volt-launcher' },
    pages: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        description: 'Install Volt Launcher, see how it is built, and run it from source.',
      },
      {
        slug: 'packaging',
        title: 'Packaging and integrations',
        description: 'Build installers for every platform, set up CurseForge and Discord presence.',
      },
    ],
  },
  {
    id: 'blatt',
    name: 'Blatt',
    tagline: 'HTML and CSS in pure Java.',
    home: { label: 'Source on GitHub', href: 'https://github.com/ezTxmMC/blatt', external: true },
    pages: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        description: 'Install Blatt from GitHub Packages and render your first page.',
      },
      {
        slug: 'elements-and-css',
        title: 'Elements, CSS and components',
        description: 'Typed elements, a CSS DSL, per-element styling and scoped components.',
      },
      {
        slug: 'routing',
        title: 'Routing and the server',
        description: 'Routes, HTTP methods, head merging and how rendering works.',
      },
    ],
  },
  {
    id: 'novus',
    name: 'Novus',
    tagline: 'A self-hosting language that compiles to C.',
    home: { label: 'Source on GitHub', href: 'https://github.com/ezTxmMC/novus', external: true },
    pages: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        description: 'Build or install the Novus compiler and run your first program.',
      },
      {
        slug: 'novusc',
        title: 'The novusc command line',
        description: 'Commands, build options, projects, dependencies and the run cache.',
      },
      {
        slug: 'language',
        title: 'Language tour',
        description: 'Packages, evaluation order, cascades, C blocks and project values.',
      },
    ],
  },
]

export const docPath = (product: string, slug: string) => `/docs/${product}/${slug}`

export function findDoc(productId: string | undefined, slug: string | undefined) {
  const product = docProducts.find((p) => p.id === productId)
  const index = product?.pages.findIndex((p) => p.slug === slug) ?? -1
  if (!product || index < 0) return null
  return {
    product,
    page: product.pages[index]!,
    prev: product.pages[index - 1] ?? null,
    next: product.pages[index + 1] ?? null,
  }
}
