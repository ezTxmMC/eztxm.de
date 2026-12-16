import { voltLauncher } from '@/data/apps'
import { useLatestRelease } from '@/hooks/useGithub'

import { AppPage } from './app/AppPage'

export function Component() {
  // The stable release from the build-time snapshot first, then whatever GitHub says is newest.
  const { data } = useLatestRelease(voltLauncher.release, {
    product: 'volt-launcher',
    repo: 'ezTxmMC/volt-launcher',
    stable: true,
  })
  return <AppPage app={voltLauncher} release={data} />
}
