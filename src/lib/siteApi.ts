import { defaultSiteConfig } from '@/data/defaults'

import { parseSiteConfig, type SiteConfig } from './siteConfig'

/** Public read. Never throws: any problem means "use the built-in defaults". */
export async function fetchSiteConfig(signal?: AbortSignal): Promise<SiteConfig> {
  try {
    const res = await fetch('/api/config', {
      headers: { Accept: 'application/json' },
      cache: 'no-cache',
      signal,
    })
    // Without the API, nginx answers with index.html. That is not JSON, so ignore it.
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('application/json')) {
      return defaultSiteConfig
    }
    const data = (await res.json()) as { config?: unknown }
    if (!data.config) return defaultSiteConfig
    const parsed = parseSiteConfig(data.config)
    return parsed.ok ? parsed.value : defaultSiteConfig
  } catch {
    return defaultSiteConfig
  }
}

export class AdminApiError extends Error {
  readonly status: number
  readonly details: string[]
  readonly retryAfter?: number

  constructor(status: number, message: string, details: string[] = [], retryAfter?: number) {
    super(message)
    this.name = 'AdminApiError'
    this.status = status
    this.details = details
    this.retryAfter = retryAfter
  }

  /** The API itself didn't answer (not running, or nginx isn't proxying /api yet). */
  get unreachable() {
    return this.status === 0
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        // Our server only accepts state-changing requests that carry this header.
        'X-Requested-With': 'eztxm-admin',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new AdminApiError(0, 'The admin API is unreachable.')
  }
  if (!(res.headers.get('content-type') ?? '').includes('application/json')) {
    throw new AdminApiError(0, 'The admin API is unreachable.')
  }
  const data = (await res.json()) as {
    error?: string
    errors?: string[]
    retryAfter?: number
  } & Record<string, unknown>
  if (!res.ok) {
    throw new AdminApiError(
      res.status,
      data.error ?? 'Request failed.',
      data.errors,
      data.retryAfter,
    )
  }
  return data as T
}

export const adminApi = {
  session: () => request<{ authenticated: boolean }>('GET', '/session'),
  login: (password: string) => request<{ authenticated: boolean }>('POST', '/login', { password }),
  logout: () => request<{ authenticated: boolean }>('POST', '/logout', {}),
  save: (config: SiteConfig) =>
    request<{ config: SiteConfig; updatedAt: string }>('PUT', '/config', { config }),
  reset: () => request<{ config: null }>('DELETE', '/config'),
}
