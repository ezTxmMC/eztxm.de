import { Link } from 'react-router'

import { nav, profile } from '@/data/site'
import { useSiteConfig } from '@/hooks/useSiteConfig'

import { Icon } from './Icon'
import { RevealEmail } from './RevealEmail'

export function Footer() {
  const { profile: me, socials } = useSiteConfig()
  return (
    <footer className="mt-32 border-t border-line">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="text-2xl font-extrabold tracking-tight">{profile.handle}</p>
          <p className="max-w-xs text-[0.95rem] text-muted">
            {me.role}, based in {me.location}.
          </p>
          <RevealEmail
            kind="contact"
            buttonClassName="link inline-flex items-center gap-2 text-[0.95rem]"
            linkClassName="link inline-flex items-center gap-2 text-[0.95rem]"
          />
        </div>

        <nav aria-label="Pages">
          <h2 className="mb-3 text-sm font-semibold text-fg">Pages</h2>
          <ul className="space-y-2 text-[0.95rem]">
            {nav.map((item) => (
              <li key={item.to}>
                <Link className="text-muted transition-colors hover:text-fg" to={item.to}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Elsewhere">
          <h2 className="mb-3 text-sm font-semibold text-fg">Elsewhere</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.95rem]">
            {socials.map((s, i) => (
              <li key={`${s.href}-${i}`}>
                <a
                  className="inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name={s.id} size={16} />
                  {s.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-sm text-muted">
          <p>
            © {new Date().getFullYear()} {profile.handle}
          </p>
          <Link className="transition-colors hover:text-fg" to="/imprint">
            Imprint
          </Link>
        </div>
      </div>
    </footer>
  )
}
