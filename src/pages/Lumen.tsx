import { lumen } from '@/data/apps'
import { useAppRelease } from '@/hooks/useGithub'

import { AppPage } from './app/AppPage'

export function Component() {
  // Lumen publishes through its own CDN, so this stays on the snapshot (no GitHub repo set).
  const { data } = useAppRelease(lumen)
  return <AppPage app={lumen} release={data} />
}
