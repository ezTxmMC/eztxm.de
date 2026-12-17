import { CodeBlock } from '@/components/CodeBlock'
import { Icon } from '@/components/Icon'
import type { AppInfo } from '@/data/apps'
import { formatDate, formatSize } from '@/lib/format'
import {
  ARCH_LABEL,
  KIND_LABEL,
  PLATFORM_LABEL,
  type Platform,
  type Release,
  type ReleaseFile,
} from '@/lib/releases'

const PLATFORMS: Platform[] = ['linux', 'windows', 'macos']

interface Props {
  app: AppInfo
  release: Release
  detected: Platform | null
}

/** One list of downloads. Only the first button is emphasised, so six files don't all shout. */
function FileList({ files, emphasise }: { files: ReleaseFile[]; emphasise: boolean }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {files.map((f, i) => (
        <li
          key={f.name}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4"
        >
          <div className="min-w-0">
            <p className="font-semibold">
              {KIND_LABEL[f.kind]}
              <span className="ml-2 font-normal text-muted">{ARCH_LABEL[f.arch]}</span>
            </p>
            <p className="break-all font-mono text-[0.8rem] text-muted">{f.name}</p>
          </div>
          <a
            href={f.url}
            className={`btn ${emphasise && i === 0 ? 'btn-app' : ''}`}
            rel="noopener"
            aria-label={`Download ${formatSize(f.size)}, ${f.name}`}
          >
            <Icon name="download" size={17} />
            Download {formatSize(f.size)}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function DownloadSection({ app, release, detected }: Props) {
  const withHashes = release.files.filter((f) => f.sha512)

  return (
    <section id="download" className="wrap scroll-mt-24" aria-labelledby="download-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="space-y-2">
          <h2 id="download-title" className="h-section">
            Download {app.name}
          </h2>
          <p className="text-muted">
            Version {release.version.replace(/^v/, '')}, released {formatDate(release.date)}
            {release.notes ? `. ${release.notes}.` : '.'}
          </p>
        </div>
        <a
          className="link text-[0.98rem]"
          href={release.pageUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {release.prerelease ? 'Release notes on GitHub' : 'Source and releases on GitHub'}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>

      <div className="border-b border-line">
        {PLATFORMS.map((platform) => {
          const files = release.files.filter((f) => f.platform === platform)
          const install = app.install[platform]
          // A platform the app supports stays visible even when this release has no file for it yet
          // (a macOS build can land a little after the others), so nobody thinks it was dropped.
          const missing =
            app.missing?.[platform] ??
            (install
              ? `No ${PLATFORM_LABEL[platform]} build is attached to this release yet. It may still be on its way, so check the release on GitHub.`
              : undefined)
          if (files.length === 0 && !missing) return null
          const recommended = platform === detected && files.length > 0
          // x64 is what most people need. Other architectures sit one click away.
          const hasX64 = files.some((f) => f.arch === 'x64')
          const primary = hasX64 ? files.filter((f) => f.arch === 'x64') : files
          const secondary = hasX64 ? files.filter((f) => f.arch !== 'x64') : []

          return (
            <div
              key={platform}
              className="grid gap-5 border-t border-line py-8 md:grid-cols-[11rem_1fr] md:gap-10"
            >
              <div className="space-y-2">
                <h3 className="text-xl font-bold">{install?.title ?? PLATFORM_LABEL[platform]}</h3>
                {recommended && (
                  <span className="chip !border-app !text-fg">
                    <span aria-hidden className="size-2 rounded-full bg-app" />
                    Your system
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-6">
                {files.length > 0 ? (
                  <div className="space-y-4">
                    <FileList files={primary} emphasise={recommended} />
                    {secondary.length > 0 && (
                      <details className="rounded-xl border border-line">
                        <summary className="cursor-pointer px-4 py-3 font-medium">
                          {secondary.length} more for {ARCH_LABEL[secondary[0]!.arch]}
                        </summary>
                        <div className="border-t border-line">
                          <FileList files={secondary} emphasise={false} />
                        </div>
                      </details>
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-line-strong p-4 text-muted">
                    {missing}
                  </p>
                )}

                {install && files.length > 0 && (
                  <div className="space-y-3">
                    <p className="font-semibold">How to install</p>
                    <ul className="list-disc space-y-1.5 pl-5 text-[0.98rem] text-muted marker:text-line-strong">
                      {install.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    {install.code && <CodeBlock lang="bash">{install.code}</CodeBlock>}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 space-y-3 text-[0.95rem] text-muted">
        {release.checksumsUrl && (
          <p>
            Verify downloads with the{' '}
            <a className="link" href={release.checksumsUrl} rel="noopener">
              published SHA-256 sums
            </a>
            .
          </p>
        )}
        {app.devBuild && (
          <p>
            {app.devBuild.text}{' '}
            <a className="link" href={app.devBuild.url} target="_blank" rel="noopener noreferrer">
              Open the dev release
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        )}
        {withHashes.length > 0 && (
          <details className="group">
            <summary className="cursor-pointer font-medium text-fg">SHA-512 checksums</summary>
            <dl className="mt-3 space-y-3">
              {withHashes.map((f) => (
                <div key={f.name}>
                  <dt className="font-mono text-[0.8rem] text-fg">{f.name}</dt>
                  <dd className="break-all font-mono text-[0.75rem]">{f.sha512}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </div>
    </section>
  )
}
