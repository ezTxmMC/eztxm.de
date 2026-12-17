import { Seo } from '@/components/Seo'

import { AppsSection } from './home/AppsSection'
import { ContactSection } from './home/ContactSection'
import { Hero } from './home/Hero'
import { TEAMS_ENABLED } from '@/data/site'

import { OrgsSection } from './home/OrgsSection'
import { StackSection } from './home/StackSection'
import { WorkSection } from './home/WorkSection'

export function Component() {
  return (
    <>
      <Seo
        path="/"
        description="Tom (ezTxmMC) builds desktop apps, developer tools and the servers they run on. Quorum, Novus, Blatt and more, with docs and downloads."
      />
      <Hero />
      <div className="space-y-28 md:space-y-36">
        <AppsSection />
        <WorkSection />
        <StackSection />
        {TEAMS_ENABLED && <OrgsSection />}
        <ContactSection />
      </div>
    </>
  )
}
