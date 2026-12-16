export const GITHUB_USER = 'ezTxmMC'
const API = 'https://api.github.com'

export interface Repo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics?: string[]
  created_at: string
  updated_at: string
  pushed_at: string
  fork: boolean
  archived: boolean
  owner: { login: string; avatar_url: string; html_url: string }
}

export interface GitHubUser {
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  html_url: string
  public_repos: number
  followers: number
}

export interface GitHubOrg {
  login: string
  name: string | null
  description: string | null
  avatar_url: string
  html_url: string
  blog: string | null
  location: string | null
  public_repos: number
}

export interface GitHubMember {
  login: string
  avatar_url: string
  html_url: string
}

export class GitHubError extends Error {
  readonly status: number
  readonly rateLimited: boolean

  constructor(status: number, rateLimited: boolean) {
    super(rateLimited ? 'GitHub rate limit reached' : `GitHub API error ${status}`)
    this.name = 'GitHubError'
    this.status = status
    this.rateLimited = rateLimited
  }
}

export async function ghFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: 'application/vnd.github+json' },
    signal,
  })
  if (!res.ok) {
    // GitHub says "API rate limit exceeded" in the body and sets x-ratelimit-remaining: 0.
    // Read both, because the header is only visible to us when CORS exposes it.
    let limited = res.status === 429
    if (res.status === 403) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null
      limited =
        res.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(body?.message ?? '')
    }
    throw new GitHubError(res.status, limited)
  }
  return (await res.json()) as T
}

/** Repos that are profile scaffolding rather than projects. */
export function isProject(repo: Repo): boolean {
  return repo.name !== '.github' && repo.name.toLowerCase() !== repo.owner.login.toLowerCase()
}

export const userReposPath = `/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`
export const userPath = `/users/${GITHUB_USER}`
export const orgReposPath = (org: string) => `/orgs/${org}/repos?per_page=100&sort=pushed`
export const orgPath = (org: string) => `/orgs/${org}`
export const orgMembersPath = (org: string) => `/orgs/${org}/public_members?per_page=100`
