import { voltLauncher } from '@/data/apps'
import { useAppRelease } from '@/hooks/useGithub'

import { AppPage } from './app/AppPage'

export function Component() {
  // The stable release from the build-time snapshot first, then whatever GitHub says is newest.
  const { data } = useAppRelease(voltLauncher)
  return <AppPage app={voltLauncher} release={data} />
}
