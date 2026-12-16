import { queryOptions, useQuery } from '@tanstack/react-query'

import { defaultSiteConfig } from '@/data/defaults'
import { fetchSiteConfig } from '@/lib/siteApi'
import type { SiteConfig } from '@/lib/siteConfig'

export const siteConfigQuery = queryOptions({
  queryKey: ['site-config'],
  queryFn: ({ signal }) => fetchSiteConfig(signal),
  // Render the built-in defaults at once, then swap in what /admin saved.
  initialData: defaultSiteConfig,
  initialDataUpdatedAt: 0,
  staleTime: 60_000,
  retry: false,
})

export function useSiteConfig(): SiteConfig {
  return useQuery(siteConfigQuery).data
}
