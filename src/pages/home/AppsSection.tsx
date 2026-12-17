import { Link } from 'react-router'

import { Icon } from '@/components/Icon'
import { SectionHead } from '@/components/SectionHead'
import { apps, type AppInfo } from '@/data/apps'
import { useAppRelease } from '@/hooks/useGithub'
import { PLATFORM_LABEL } from '@/lib/releases'

function AppCard({ app }: { app: AppInfo }) {
  // Same cached query as the app's own page, so the live version shows here too.
  const { data: release } = useAppRelease(app)
  const platforms = [...new Set(release.files.map((f) => f.platform))]
  return (
    <article
      data-app={app.id}
      className="lift group relative flex flex-col gap-6 md:max-xl:last:col-span-2 rounded-2xl border border-line bg-surface/60 p-6 transition-colors hover:border-app sm:p-8"
    >
      <div className="flex items-center gap-4">
        <img src={app.mark} alt="" width="52" height="52" className="size-13" />
        <div>
          <h3 className="text-4xl font-extrabold tracking-tight">
            <Link to={`/${app.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
              {app.name}
            </Link>
          </h3>
          <p className="font-medium text-muted">{app.tagline}</p>
        </div>
      </div>

      <p className="text-[1.02rem] text-muted">{app.summary}</p>

      <div className="mt-auto space-y-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            to={`/${app.id}#download`}
            className="btn btn-app relative z-10"
            aria-label={`Download ${app.name}`}
          >
            <Icon name="download" size={18} />
            Download
          </Link>
          <Link to={app.docs} className="link relative z-10 text-[0.98rem]">
            Read the docs
          </Link>
        </div>
        <p className="text-sm text-muted">
          Version {release.version.replace(/^v/, '')} ·{' '}
          {platforms.map((p) => PLATFORM_LABEL[p]).join(', ')}
        </p>
      </div>
    </article>
  )
}

export function AppsSection() {
  return (
    <section className="wrap" aria-labelledby="apps-title">
      <SectionHead title="Apps you can download" id="apps-title">
        Desktop apps I build and ship myself, each with docs and installers.
      </SectionHead>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {apps.map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>
    </section>
  )
}
