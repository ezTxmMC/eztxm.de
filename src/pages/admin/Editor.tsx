import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { defaultSiteConfig } from '@/data/defaults'
import { siteConfigQuery } from '@/hooks/useSiteConfig'
import { AdminApiError, adminApi } from '@/lib/siteApi'
import { parseSiteConfig, type SiteConfig } from '@/lib/siteConfig'

import {
  FeaturedSection,
  OrgsSection,
  ProfileSection,
  SocialsSection,
  StackSection,
} from './sections'

const TABS = [
  { id: 'orgs', label: 'Teams' },
  { id: 'featured', label: 'Projects' },
  { id: 'socials', label: 'Links' },
  { id: 'profile', label: 'Profile' },
  { id: 'stack', label: 'Stack' },
] as const
type TabId = (typeof TABS)[number]['id']

const same = (a: SiteConfig, b: SiteConfig) => JSON.stringify(a) === JSON.stringify(b)

interface Props {
  onSignedOut: () => void
}

/** Loads the live config first, so the form never starts from stale defaults. */
export function Editor({ onSignedOut }: Props) {
  const live = useQuery({ ...siteConfigQuery, staleTime: 0, refetchOnMount: 'always' })
  if (!live.isFetchedAfterMount) {
    return <p className="py-10 text-lg text-muted">Loading the current settings…</p>
  }
  return <EditorForm initial={live.data} onSignedOut={onSignedOut} />
}

function EditorForm({ initial, onSignedOut }: { initial: SiteConfig; onSignedOut: () => void }) {
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(initial))
  const [baseline, setBaseline] = useState<SiteConfig>(initial)
  const [tab, setTab] = useState<TabId>('orgs')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const dirty = !same(draft, baseline)

  // Don't let a stray tab close throw away edits.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function handleApiError(err: unknown) {
    if (err instanceof AdminApiError && err.status === 401) {
      onSignedOut()
    } else if (err instanceof AdminApiError && err.details.length > 0) {
      setErrors(err.details)
    } else if (err instanceof AdminApiError && err.unreachable) {
      setErrors([
        'The admin API is not reachable. Your edits are still here; try again in a moment.',
      ])
    } else {
      setErrors(['Saving failed. Try again.'])
    }
  }

  async function save() {
    setNotice('')
    const check = parseSiteConfig(draft)
    if (!check.ok) {
      setErrors(check.errors)
      return
    }
    setErrors([])
    setSaving(true)
    try {
      const { config } = await adminApi.save(check.value)
      queryClient.setQueryData(siteConfigQuery.queryKey, config)
      setBaseline(config)
      setDraft(structuredClone(config))
      setNotice('Saved. The site now shows these changes.')
    } catch (err) {
      handleApiError(err)
    } finally {
      setSaving(false)
    }
  }

  async function reset() {
    setSaving(true)
    setErrors([])
    setNotice('')
    try {
      await adminApi.reset()
      queryClient.setQueryData(siteConfigQuery.queryKey, defaultSiteConfig)
      setBaseline(defaultSiteConfig)
      setDraft(structuredClone(defaultSiteConfig))
      setResetKey((k) => k + 1)
      setConfirmReset(false)
      setNotice('Reset. The site shows its built-in content again.')
    } catch (err) {
      handleApiError(err)
    } finally {
      setSaving(false)
    }
  }

  async function signOut() {
    try {
      await adminApi.logout()
    } finally {
      onSignedOut()
    }
  }

  function onTabKey(e: React.KeyboardEvent, index: number) {
    const move = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!move) return
    e.preventDefault()
    const next = TABS[(index + move + TABS.length) % TABS.length]!
    setTab(next.id)
    tabRefs.current[next.id]?.focus()
  }

  const sectionProps = { draft, setDraft }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="space-y-3">
          <h1 className="text-[clamp(2.5rem,1.4rem+4.5vw,4.75rem)] font-extrabold leading-none tracking-tight">
            Admin
          </h1>
          <p className="lede !text-[1.1rem]">
            Edit what the site shows. Changes go live when you save.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a className="btn" href="/" target="_blank" rel="noopener noreferrer">
            View site
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <button type="button" className="btn" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Sections"
        className="flex flex-wrap gap-2 border-b border-line pb-4"
      >
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={[
              'min-h-11 rounded-lg px-4 text-base font-semibold transition-colors',
              tab === t.id
                ? 'bg-accent text-on-accent'
                : 'text-muted hover:bg-surface-2 hover:text-fg',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        key={`${tab}-${resetKey}`}
      >
        {tab === 'orgs' && <OrgsSection {...sectionProps} />}
        {tab === 'featured' && <FeaturedSection {...sectionProps} />}
        {tab === 'socials' && <SocialsSection {...sectionProps} />}
        {tab === 'profile' && <ProfileSection {...sectionProps} />}
        {tab === 'stack' && <StackSection {...sectionProps} />}
      </div>

      {/* Sticky save bar */}
      <div className="sticky bottom-4 z-30 rounded-2xl border border-line-strong bg-surface/95 p-4 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur">
        {errors.length > 0 && (
          <div role="alert" className="mb-4 rounded-xl border border-danger/60 p-4">
            <p className="font-bold text-danger">Some fields need fixing.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.98rem]">
              {errors.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={!dirty || saving}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={!dirty || saving}
            onClick={() => {
              setDraft(structuredClone(baseline))
              setResetKey((k) => k + 1)
              setErrors([])
              setNotice('')
            }}
          >
            Discard changes
          </button>
          <p role="status" aria-live="polite" className="text-[0.98rem] text-muted">
            {dirty ? 'You have unsaved changes.' : notice}
          </p>

          <div className="ml-auto">
            {confirmReset ? (
              <span className="flex flex-wrap items-center gap-3">
                <span className="text-[0.98rem]">Go back to the built-in content?</span>
                <button
                  type="button"
                  className="btn !border-danger !text-danger"
                  onClick={reset}
                  disabled={saving}
                >
                  Yes, reset
                </button>
                <button type="button" className="btn" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="link text-[0.98rem]"
                onClick={() => setConfirmReset(true)}
              >
                Reset to defaults
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
