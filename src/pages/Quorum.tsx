import { quorum } from '@/data/apps'
import { useLatestRelease } from '@/hooks/useGithub'

import { AppPage } from './app/AppPage'

export function Component() {
  // Shows the build-time snapshot at once, then the newest GitHub release.
  const { data } = useLatestRelease(quorum.release, {
    product: 'quorum',
    repo: 'ezTxmMC/quorum',
    stable: false,
  })
  return <AppPage app={quorum} release={data} />
}
