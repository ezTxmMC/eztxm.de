import type { ReactNode } from 'react'

import { RevealEmail } from '@/components/RevealEmail'
import { Seo } from '@/components/Seo'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-7 md:grid md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="mb-3 text-lg font-bold md:mb-0">{title}</h2>
      <div className="space-y-3 text-[1.02rem] leading-relaxed">{children}</div>
    </section>
  )
}

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const social = [
  ['YouTube', 'https://youtube.com/@eztxmmc'],
  ['YouTube (VODs)', 'https://www.youtube.com/@ezTxmVODs'],
  ['Twitch', 'https://twitch.tv/eztxmmc'],
  ['Instagram', 'https://instagram.com/eztxmmc'],
  ['Bluesky', 'https://bsky.app/profile/eztxm.de'],
] as const

// Legal text is German on purpose and unchanged from the previous site.
export function Component() {
  return (
    <div className="wrap pb-8 pt-10 md:pt-16" lang="de">
      <Seo title="Impressum" path="/imprint" description="Impressum und rechtliche Angaben." />

      <header className="mb-12 max-w-2xl space-y-4">
        <h1 className="text-[clamp(2.5rem,1.4rem+4.5vw,4.75rem)] font-extrabold leading-none tracking-tight">
          Impressum
        </h1>
        <p className="lede">
          Angaben zu Verantwortlichem, Kontaktwegen und rechtlichen Hinweisen für ezTxmMC.
        </p>
      </header>

      <div className="max-w-4xl border-b border-line">
        <Block title="Verantwortlicher">
          <p className="text-xl font-semibold">Tom Handrick</p>
          <address className="not-italic">
            ezTxmMC
            <br />
            Gladiolenweg 30
            <br />
            14772 Brandenburg an der Havel
          </address>
        </Block>

        <Block title="Kontakt">
          <p>Erreichbar per E-Mail – ideal für geschäftliche oder rechtliche Anfragen.</p>
          <p>
            <RevealEmail
              kind="business"
              label="E-Mail-Adresse anzeigen"
              linkClassName="link font-semibold"
            />
          </p>
        </Block>

        <Block title="Social Media">
          <ul className="space-y-1.5">
            {social.map(([label, href]) => (
              <li key={label}>
                <a className="link" href={href} {...ext}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Verbraucherstreitbeilegung">
          <p>
            Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
            Verbraucherschlichtungsstelle teilzunehmen.
          </p>
        </Block>
      </div>

      <p className="mt-6 text-sm text-muted">
        Quelle:{' '}
        <a className="link" href="https://www.e-recht24.de" {...ext}>
          https://www.e-recht24.de
        </a>
      </p>
    </div>
  )
}
