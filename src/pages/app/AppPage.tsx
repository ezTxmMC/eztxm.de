import { useMemo } from 'react'
import { Link } from 'react-router'

import { Icon } from '@/components/Icon'
import { Seo } from '@/components/Seo'
import type { AppInfo } from '@/data/apps'
import { mdxComponents } from '@/components/mdxComponents'
import { formatDate, formatSize } from '@/lib/format'
import { detectPlatform, recommendedFile } from '@/lib/os'
import { CHANNEL_LABEL, KIND_LABEL, PLATFORM_LABEL, channelOf, type Release } from '@/lib/releases'

import { DownloadSection } from './DownloadSection'

interface Props {
  app: AppInfo
  release: Release
}

export function AppPage({ app, release }: Props) {
  const detected = useMemo(() => detectPlatform(), [])
  const pick = recommendedFile(release, detected)
  const channel = channelOf(release.version, release.prerelease)
  const Snippet = app.snippet.Content
  // A long word ("Launcher") can't wrap, so long names get a smaller title to stay clear of the mark.
  const longestWord = Math.max(...app.name.split(' ').map((w) => w.length))

  return (
    <div data-app={app.id} className="space-y-24 pb-8 md:space-y-32">
      <Seo
        title={`${app.name}: ${app.tagline.replace(/\.$/, '')}`}
        path={`/${app.id}`}
        description={`${app.summary} Free download, docs and source.`}
      />

      <header className="wrap relative pt-10 md:pt-16">
        {/* The big mark lives beside the text only, so it can never run into the buttons below. */}
        <div className="relative">
          <img
            src={app.mark}
            alt=""
            aria-hidden
            className="pointer-events-none absolute right-0 top-1/2 hidden w-[20rem] -translate-y-1/2 select-none xl:block 2xl:w-[26rem]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <img src={app.mark} alt="" width="56" height="56" className="size-14 xl:hidden" />
            <span className="chip">
              Version {release.version.replace(/^v/, '')} · {formatDate(release.date)}
            </span>
            {channel !== 'release' && (
              <span className="chip !border-accent !text-fg">{CHANNEL_LABEL[channel]}</span>
            )}
          </div>

          <h1
            className={`mt-6 font-extrabold leading-[0.85] tracking-[-0.018em] xl:max-w-[calc(100%-24rem)] 2xl:max-w-[calc(100%-30rem)] ${
              longestWord > 6
                ? 'text-[clamp(3.5rem,1.5rem+11vw,8.5rem)]'
                : 'text-[clamp(4rem,2rem+14vw,11rem)]'
            }`}
          >
            {app.name}
          </h1>
          <p className="mt-6 text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] font-bold leading-tight">
            {app.tagline}
          </p>
          <p className="lede mt-4">{app.summary}</p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {pick ? (
            <a href={pick.url} className="btn btn-app" rel="noopener">
              <Icon name="download" size={18} />
              Download for {PLATFORM_LABEL[pick.platform]}
              <span className="font-normal">
                {KIND_LABEL[pick.kind]}, {formatSize(pick.size)}
              </span>
            </a>
          ) : (
            <a href="#download" className="btn btn-app">
              <Icon name="download" size={18} />
              See downloads
            </a>
          )}
          {pick && (
            <a href="#download" className="btn">
              All downloads
            </a>
          )}
          <Link to={app.docs} className="btn">
            <Icon name="book" size={18} />
            Docs
          </Link>
          <a className="btn" href={app.repo} target="_blank" rel="noopener noreferrer">
            <Icon name="github" size={18} />
            Source
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <p className="mt-5 text-sm text-muted">
          {app.license} licensed
          {app.status ? `. ${app.status}` : '.'}
        </p>
      </header>

      <section className="wrap" aria-labelledby="highlights-title">
        <h2 id="highlights-title" className="h-section mb-10">
          What it does
        </h2>
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {app.highlights.map((h) => (
            <li key={h.title} className="border-t border-line pt-5">
              <h3 className="mb-2 text-xl font-bold">{h.title}</h3>
              <p className="text-muted">{h.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <DownloadSection app={app} release={release} detected={detected} />

      <section className="wrap" aria-labelledby="snippet-title">
        <h2 id="snippet-title" className="h-section mb-3">
          {app.snippet.title}
        </h2>
        <p className="lede mb-8 !text-[1.05rem]">{app.snippet.caption}</p>
        <div className="max-w-3xl">
          <Snippet components={mdxComponents} />
        </div>
      </section>

      <section className="wrap" aria-labelledby="more-title">
        <h2 id="more-title" className="h-section mb-8">
          Under the hood
        </h2>
        <ul className="flex flex-wrap gap-2">
          {app.stack.map((s) => (
            <li key={s} className="chip !text-fg">
              {s}
            </li>
          ))}
        </ul>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[1rem]">
          <Link className="link" to={app.docs}>
            Read the docs
          </Link>
          <a className="link" href={app.repo} target="_blank" rel="noopener noreferrer">
            Source code
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a className="link" href={`${app.repo}/issues`} target="_blank" rel="noopener noreferrer">
            Report an issue
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </section>
    </div>
  )
}
