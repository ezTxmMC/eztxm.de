import { Icon } from '@/components/Icon'
import { RevealEmail } from '@/components/RevealEmail'
import { useSiteConfig } from '@/hooks/useSiteConfig'

export function ContactSection() {
  const { socials } = useSiteConfig()
  return (
    <section className="wrap" aria-labelledby="contact-title">
      <div className="border-t border-line pt-14">
        <h2
          id="contact-title"
          className="max-w-3xl text-[clamp(2.25rem,1.2rem+4.5vw,5rem)] font-extrabold leading-[0.98] tracking-tight"
        >
          Want to build something together?
        </h2>
        <p className="lede mt-6">
          Projects, collaborations or a question about one of my apps: write me an email.
        </p>
        <p className="mt-6 text-2xl font-bold sm:text-3xl">
          <RevealEmail
            kind="contact"
            label="Show my email address"
            buttonClassName="btn btn-primary"
            linkClassName="group"
            render={(email) => <span className="mark">{email}</span>}
          />
        </p>

        <ul className="mt-10 flex flex-wrap gap-2" aria-label="Social profiles">
          {socials.map((s, i) => (
            <li key={`${s.href}-${i}`}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-[0.95rem] font-medium transition-colors hover:border-fg"
              >
                <Icon name={s.id} size={16} />
                {s.label}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
