import { Link } from 'react-router'

import { AvatarSticker } from '@/components/AvatarSticker'
import { Seo } from '@/components/Seo'
import { profile as constants, REDIRECTS } from '@/data/site'
import { useSiteConfig } from '@/hooks/useSiteConfig'
import { useAllRepos } from '@/hooks/useGithub'
import { languageColor } from '@/lib/languages'
import { effectiveLanguage } from '@/lib/novus'

import { ContactSection } from './home/ContactSection'

const doing = [
  {
    title: 'Fullstack development',
    text: 'Web, mobile and desktop apps built around clean architecture: React and Electron on the front, Java, Go and TypeScript behind them, Flutter when it needs to be mobile.',
  },
  {
    title: 'Infrastructure',
    text: 'Self-hosted server environments and network engineering. I run my own services on Linux, Docker, Proxmox and nginx, including the CDN that serves Lumen’s downloads.',
  },
  {
    title: 'Tools for developers',
    text: 'A programming language (Novus), an IDE (Lumen), a Java HTML library (Blatt) and a few clients I wanted for myself. Open source where I can.',
  },
] as const

function LanguageMix() {
  const { repos, pending } = useAllRepos()
  const counts = new Map<string, number>()
  for (const r of repos) {
    const language = effectiveLanguage(r.full_name, r.language)
    if (r.fork || !language) continue
    counts.set(language, (counts.get(language) ?? 0) + 1)
  }
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const total = rows.reduce((n, [, c]) => n + c, 0)

  if (pending) return <div className="skeleton h-24 max-w-3xl" aria-hidden />
  if (total === 0) return null

  return (
    <div className="max-w-3xl">
      <div className="flex h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        {rows.map(([lang, count]) => (
          <span
            key={lang}
            style={{ width: `${(count / total) * 100}%`, background: languageColor(lang) }}
          />
        ))}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 text-[0.98rem] sm:grid-cols-3">
        {rows.map(([lang, count]) => (
          <li
            key={lang}
            className="flex items-center justify-between gap-3 border-b border-line py-1.5"
          >
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className="size-2.5 rounded-full ring-1 ring-fg/15"
                style={{ background: languageColor(lang) }}
              />
              {lang}
            </span>
            <span className="text-muted">
              {count} {count === 1 ? 'repo' : 'repos'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Component() {
  const { profile, stack } = useSiteConfig()
  return (
    <>
      <Seo
        title="About"
        path="/about"
        description="Tom (ezTxmMC): fullstack developer and infrastructure engineer from Germany, in training as an IT specialist for application development."
      />

      <div className="wrap pb-8 pt-10 md:pt-16">
        <header className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div className="space-y-6">
            <h1 className="text-[clamp(2.75rem,1.4rem+5.5vw,6rem)] font-extrabold leading-[0.95] tracking-tight">
              Hi, I’m Tom.
            </h1>
            <p className="lede">
              <strong>
                I’m a {profile.role.toLowerCase()} from {profile.location}.
              </strong>{' '}
              I design and build applications across web, mobile and desktop, and I care about clean
              architecture and infrastructure that stays up. Right now I’m {profile.training}.
            </p>
            <p className="text-muted">
              Online I go by <span className="font-semibold text-fg">{constants.handle}</span>. You
              can also find me on{' '}
              <a
                className="link"
                href={REDIRECTS['/ttv']}
                target="_blank"
                rel="noopener noreferrer"
              >
                Twitch
              </a>{' '}
              and{' '}
              <a className="link" href={REDIRECTS['/yt']} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
              .
            </p>
          </div>
          <AvatarSticker className="hidden size-56 shrink-0 rotate-[4deg] md:block" />
        </header>
      </div>

      <div className="mt-24 space-y-24 md:space-y-32">
        <section className="wrap" aria-labelledby="doing-title">
          <h2 id="doing-title" className="h-section mb-10">
            What I do
          </h2>
          <div className="grid gap-10 md:grid-cols-3">
            {doing.map((d) => (
              <div key={d.title} className="border-t border-line pt-5">
                <h3 className="mb-2 text-xl font-bold">{d.title}</h3>
                <p className="text-muted">{d.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap" aria-labelledby="mix-title">
          <h2 id="mix-title" className="h-section mb-3">
            Languages in my repositories
          </h2>
          <p className="lede mb-8 !text-[1.05rem]">
            Counted live across my own repos and my teams’ (forks left out). GitHub doesn’t know
            Novus, so a repo written mostly in Novus is counted as Novus.
          </p>
          <LanguageMix />
          <p className="mt-8 max-w-2xl text-muted">
            <span className="font-semibold text-fg">Learning right now:</span>{' '}
            {stack.learning.join(', ')}. The full toolbox is on the{' '}
            <Link to="/#stack-title" className="link">
              home page
            </Link>
            .
          </p>
        </section>

        <ContactSection />
      </div>
    </>
  )
}
