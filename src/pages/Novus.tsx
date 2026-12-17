import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { CodeBlock } from '@/components/CodeBlock'
import { Icon } from '@/components/Icon'
import { Seo } from '@/components/Seo'
import { mdxComponents } from '@/components/mdxComponents'
import { useLatestRelease } from '@/hooks/useGithub'
import type { Release } from '@/lib/releases'
import novusSnapshot from '@/data/releases/novus.json'
import bench from '@/data/novus-benchmarks.json'
import Cascade from '@/content/snippets/novus-cascade.mdx'
import Fixpoint from '@/content/snippets/novus-fixpoint.mdx'
import Hello from '@/content/snippets/novus-hello.mdx'
import Install from '@/content/snippets/novus-install.mdx'
import Native from '@/content/snippets/novus-native.mdx'

const INSTALL_COMMAND =
  'curl -fsSL https://raw.githubusercontent.com/ezTxmMC/novus/master/install.sh | sh'
const REPO = 'https://github.com/ezTxmMC/novus'

const stats = (version: string) => [
  { label: 'compiler', value: version },
  { label: 'lines of compiler', value: '15.4k' },
  { label: 'std modules', value: '34' },
  { label: 'dependency', value: 'cc' },
]

const features = [
  {
    title: 'Self-hosting fixpoint',
    text: 'The compiler is written in Novus and compiles itself byte-identically from a checked-in C snapshot. The only dependency is cc.',
    to: '/docs/novus/bootstrapping',
  },
  {
    title: 'Native speed and OS threads',
    text: 'Compiles to portable single-file C with NaN-boxing, bump-pointer TLABs, and real OS and virtual threads. Benchmarked against C++, Rust, Go, Crystal, Java, Node and Python.',
    to: '/novus/benchmarks',
  },
  {
    title: 'Native desktop and mobile apps',
    text: 'Compile .nvh UI straight into standalone native binaries using WebKitGTK, WebView2, WKWebView or Android JNI. No Electron.',
    to: '/docs/novus/native-apps',
  },
  {
    title: 'A bridge between nv and nvh',
    text: 'Expose Novus services, stream thread-safe events from OS threads, and sync reactive state over direct WebView IPC or HTTP/SSE.',
    to: '/docs/novus/native-bridge',
  },
  {
    title: 'Direct hardware access',
    text: 'Built-in hardware module: CPU, GPU, RAM and thermal telemetry, Serial/UART, GPIO, I2C, SPI, mmap/MMIO, clipboard, audio and HID.',
    to: '/docs/novus/hardware',
  },
  {
    title: 'Batteries included, inline C',
    text: 'Classes, interfaces, enums, cascades (..), raw c { ... } blocks, 34 built-in std modules, .nvmd Markdown and Tailwind.',
    to: '/docs/novus/modules',
  },
]

/** Text on one side, a code sample on the other, so the full width gets used. */
function Split({
  id,
  title,
  flip,
  children,
  sample,
}: {
  id: string
  title: string
  flip?: boolean
  children: ReactNode
  sample: ReactNode
}) {
  return (
    <section
      id={id === 'install-title' ? 'install' : undefined}
      className="wrap"
      aria-labelledby={id}
    >
      <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-2">
        <div className={flip ? 'lg:order-2' : ''}>
          <h2 id={id} className="h-section mb-3">
            {title}
          </h2>
          {children}
        </div>
        <div className={flip ? 'min-w-0 space-y-4 lg:order-1' : 'min-w-0 space-y-4'}>{sample}</div>
      </div>
    </section>
  )
}

const code = 'rounded border border-line bg-surface-2 px-1.5 font-mono text-[0.9em]'

export function Component() {
  // The build-time snapshot shows at once, then the newest GitHub release replaces it.
  // The result is cached for half an hour and kept on the visitor's device.
  const { data: release } = useLatestRelease(novusSnapshot as unknown as Release, {
    product: 'novus',
    repo: 'ezTxmMC/novus',
    stable: false,
  })
  const version = release.version.replace(/^v/, '')

  return (
    <div data-app="novus" className="space-y-24 pb-8 md:space-y-32">
      <Seo
        title="Novus: a language that compiles itself"
        path="/novus"
        description="Novus is a self-hosting language that compiles to portable C, builds native desktop and mobile apps, and talks to hardware. All you need is a C compiler."
      />

      <header className="wrap pt-10 md:pt-16">
        <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-2">
          <div>
            <span className="chip">
              novusc {version} · self-hosting · native GUI &amp; hardware
            </span>
            <h1 className="mt-6 text-[clamp(4rem,2rem+12vw,9rem)] font-extrabold leading-[0.85] tracking-[-0.018em]">
              Novus
            </h1>
            <p className="mt-6 text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] font-bold leading-tight">
              A language that{' '}
              <span className="bg-gradient-to-r from-app to-app-2 bg-clip-text text-transparent">
                compiles itself
              </span>
              .
            </p>
            <p className="lede mt-4">
              Novus compiles to portable single-file C, reproduces its own compiler byte for byte,
              and builds standalone native desktop and mobile <code className={code}>.nvh</code>{' '}
              apps with real OS threads and direct hardware access. All you need is a C compiler.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/docs/novus/introduction" className="btn btn-app">
                <Icon name="book" size={18} />
                Get started
              </Link>
              <Link to="/novus/benchmarks" className="btn">
                Benchmarks
              </Link>
              <a className="btn" href="#install">
                <Icon name="download" size={18} />
                Install
              </a>
              <a className="btn" href={REPO} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={18} />
                Source
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6">
              {stats(version).map((s) => (
                <div key={s.label}>
                  <dt className="text-sm text-muted">{s.label}</dt>
                  <dd className="font-mono text-2xl font-semibold">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0 space-y-4">
            <Hello components={mdxComponents} />
          </div>
        </div>
      </header>

      <section className="wrap" aria-labelledby="why-title">
        <h2 id="why-title" className="h-section mb-10">
          Why Novus
        </h2>
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className="border-t border-line pt-5">
              <h3 className="mb-2 text-xl font-bold">{f.title}</h3>
              <p className="text-muted">{f.text}</p>
              <Link to={f.to} className="link mt-3 inline-block text-[0.98rem]">
                Learn more
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Split
        id="native-title"
        title="Desktop and mobile apps in one binary"
        sample={<Native components={mdxComponents} />}
      >
        <p className="lede !text-[1.05rem]">
          Ship <code className={code}>.nvh</code> interfaces as standalone native executables on
          Linux, Windows, macOS, Android and iOS. Expose backend services through{' '}
          <code className={code}>bridge</code>, query live sensors with{' '}
          <code className={code}>hardware</code>, and push updates from background OS threads.
        </p>
      </Split>

      <section className="wrap" aria-labelledby="perf-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="space-y-3">
            <h2 id="perf-title" className="h-section">
              Measured against C++, Rust, Go, Crystal, Java, Node and Python
            </h2>
            <p className="lede !text-[1.05rem]">
              Every workload is implemented in all eight languages and verified for identical
              output. {bench.workloads.length} tests in {bench.categories.length} categories.
            </p>
          </div>
          <Link to="/novus/benchmarks" className="link text-[0.98rem]">
            Open all benchmarks
          </Link>
        </div>
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {bench.categories.map((c) => (
            <li key={c.id} className="border-t border-line pt-4">
              <h3 className="text-lg font-bold">{c.title}</h3>
              <p className="text-sm text-muted">
                {bench.workloads.filter((w) => w.category === c.id).length} tests
              </p>
              <p className="mt-2 text-muted">{c.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <Split
        id="fixpoint-title"
        title="The bootstrap fixpoint"
        flip
        sample={<Fixpoint components={mdxComponents} />}
      >
        <p className="lede !text-[1.05rem]">
          Stage 2 and stage 3 of the build produce the same C, byte for byte. That is the proof that
          the compiler is a fixpoint of itself, and every commit checks it.
        </p>
      </Split>

      <Split
        id="cascade-title"
        title="Cascades, Markdown, Tailwind"
        sample={<Cascade components={mdxComponents} />}
      >
        <p className="lede !text-[1.05rem]">
          The <code className={code}>..</code> operator runs several calls on one receiver and hands
          the receiver back. Documents are <code className={code}>.nvmd</code>: Markdown with Novus
          in it. Styling comes from Tailwind.
        </p>
      </Split>

      <section id="install" className="wrap" aria-labelledby="install-title">
        <h2 id="install-title" className="h-section mb-3">
          Install in one command
        </h2>
        <p className="lede !text-[1.05rem]">
          Grab prebuilt <code className={code}>novusc</code> and{' '}
          <code className={code}>novus-lsp</code> binaries with one curl command, or bootstrap from
          the checked-in C snapshot in seconds.
        </p>
        {/* Full width, so the one-liner fits on a single line from tablet size up. */}
        <div className="mt-8 space-y-4">
          <div className="w-fit max-w-full md:[&_pre]:!whitespace-nowrap">
            <CodeBlock lang="bash">{INSTALL_COMMAND}</CodeBlock>
          </div>
          <Install components={mdxComponents} />
        </div>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[1rem]">
          <Link className="link" to="/docs/novus/introduction">
            Read the docs
          </Link>
          <a className="link" href={REPO} target="_blank" rel="noopener noreferrer">
            Source code
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a className="link" href={`${REPO}/issues`} target="_blank" rel="noopener noreferrer">
            Report an issue
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </section>
    </div>
  )
}
