// The docs sidebar and index are built from this list. Each page is the MDX file
// src/content/docs/<product>/<slug>.mdx. Add a page here and it appears everywhere.

export interface DocPage {
  slug: string
  title: string
  description: string
  /** Optional heading the page is listed under in the sidebar and index. */
  group?: string
}

export interface DocProduct {
  id: string
  name: string
  tagline: string
  /** Where the product itself lives. */
  home: { label: string; href: string; external?: boolean }
  pages: DocPage[]
}

/** Products whose docs are switched off for now. Remove an id here to bring it back. */
const DISABLED = ['lumen']

const allDocProducts: DocProduct[] = [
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
        description: 'Install Quorum, connect your models, check your limits and build it from source.',
      },
      {
        slug: 'cli',
        title: 'Command line',
        description: 'Open chats, run the terminal UI and send one-shot prompts.',
      },
      {
        slug: 'plans',
        title: 'Plans and chat processes',
        description: 'Workspace plans, the plan CLI and chats that outlive the window.',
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
        description: 'Install Volt Launcher, see how the Novus project is built, and run it from source.',
      },
      {
        slug: 'packaging',
        title: 'Packaging and integrations',
        description: 'Build installers with novusc bundle, set up the CurseForge bridge and Discord presence.',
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
    home: { label: 'Visit Novus', href: '/novus' },
    pages: [
      {
        slug: 'introduction',
        title: 'Introduction',
        description: 'What Novus is and why it exists',
        group: 'Getting started',
      },
      {
        slug: 'installation',
        title: 'Installation',
        description: 'Bootstrap from source or grab a binary',
        group: 'Getting started',
      },
      {
        slug: 'first-program',
        title: 'Your first program',
        description: 'From hello world to a native binary',
        group: 'Getting started',
      },
      {
        slug: 'cli',
        title: 'The novusc CLI',
        description: 'run, build, emit, check, fmt, lint, test, watch, update, upgrade, deps',
        group: 'Getting started',
      },
      {
        slug: 'basics',
        title: 'Basics',
        description: 'Values, variables, operators, strings',
        group: 'Language',
      },
      {
        slug: 'control-flow',
        title: 'Control flow',
        description: 'if, while, for..in, break, continue',
        group: 'Language',
      },
      {
        slug: 'methods',
        title: 'Methods',
        description: 'Parameters, returns, overloading, recursion',
        group: 'Language',
      },
      {
        slug: 'collections',
        title: 'Collections',
        description: 'Arrays and maps',
        group: 'Language',
      },
      {
        slug: 'classes',
        title: 'Classes and objects',
        description: 'Fields, inheritance, interfaces, enums',
        group: 'Language',
      },
      {
        slug: 'c-blocks',
        title: 'C blocks',
        description: 'Raw C inside Novus: c blocks and $name',
        group: 'Language',
      },
      {
        slug: 'modules',
        title: 'Modules and imports',
        description: 'Packages (folders), @file imports, std modules',
        group: 'Language',
      },
      {
        slug: 'concurrency',
        title: 'Concurrency',
        description: 'thread, virtual, async, await, sync, channels',
        group: 'Language',
      },
      {
        slug: 'hardware',
        title: 'Native hardware access',
        description:
          'Direct system telemetry, Serial/GPIO/I2C/SPI peripherals, raw device ioctl/mmap, and desktop hardware',
        group: 'Language',
      },
      {
        slug: 'nvh-components',
        title: '.nvh components',
        description: 'HTML with Novus: server rendered, live components',
        group: 'Web & Native UI',
      },
      {
        slug: 'native-apps',
        title: 'Native desktop & mobile apps',
        description:
          'Compile .nvh components into standalone native GUI executables on Linux, Windows, macOS, Android and iOS',
        group: 'Web & Native UI',
      },
      {
        slug: 'native-bridge',
        title: 'Native bridge (nv <-> nvh)',
        description:
          'Unified bidirectional RPC, events and shared state between Novus backend code and .nvh UI',
        group: 'Web & Native UI',
      },
      {
        slug: 'nvmd-documents',
        title: '.nvmd documents',
        description: 'Markdown with Novus, rendered by nvh-markdown',
        group: 'Web & Native UI',
      },
      {
        slug: 'tailwind-css',
        title: 'Tailwind CSS',
        description: 'Tailwind 4.3 for nvh projects with nvh-tailwindcss',
        group: 'Web & Native UI',
      },
      {
        slug: 'manifest',
        title: 'project.nv',
        description: 'The project manifest',
        group: 'Projects',
      },
      {
        slug: 'project-values',
        title: 'Project values',
        description: 'import project: the settings of project.nv in your code',
        group: 'Projects',
      },
      {
        slug: 'dependencies',
        title: 'Dependencies',
        description: 'require, replace and the module cache',
        group: 'Projects',
      },
      {
        slug: 'editor',
        title: 'Editor support',
        description: 'LSP and the editor plugins',
        group: 'Projects',
      },
      {
        slug: 'language-server',
        title: 'Language server',
        description: 'novus-lsp: features, diagnostics, settings',
        group: 'Projects',
      },
      {
        slug: 'architecture',
        title: 'Architecture',
        description: 'How the compiler is put together',
        group: 'Internals',
      },
      {
        slug: 'bootstrapping',
        title: 'Bootstrapping',
        description: 'The self-hosting ladder and the fixpoint',
        group: 'Internals',
      },
    ],
  },
]

export const docProducts = allDocProducts.filter((p) => !DISABLED.includes(p.id))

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

/** Splits a product's pages into consecutive groups. Pages without a group share one headless group. */
export function groupPages(pages: DocPage[]): { group?: string; pages: DocPage[] }[] {
  const groups: { group?: string; pages: DocPage[] }[] = []
  for (const page of pages) {
    const last = groups[groups.length - 1]
    if (last && last.group === page.group) last.pages.push(page)
    else groups.push({ group: page.group, pages: [page] })
  }
  return groups
}
