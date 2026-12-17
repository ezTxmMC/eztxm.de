import { quorum } from '@/data/apps'
import { useAppRelease } from '@/hooks/useGithub'

import { AppPage } from './app/AppPage'

export function Component() {
  // Shows the build-time snapshot at once, then the newest GitHub release.
  const { data } = useAppRelease(quorum)
  return <AppPage app={quorum} release={data} />
}
