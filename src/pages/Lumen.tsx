import { lumen } from '@/data/apps'

import { AppPage } from './app/AppPage'

export function Component() {
  return <AppPage app={lumen} release={lumen.release} />
}
