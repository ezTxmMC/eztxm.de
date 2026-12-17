import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'theme'
const listeners = new Set<() => void>()
const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: light)') : null

function current(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

let fadeTimer: number | undefined

function apply(theme: Theme) {
  // Ease the colours over for a moment, so the switch isn't a hard flash.
  const root = document.documentElement
  root.classList.add('theme-fade')
  window.clearTimeout(fadeTimer)
  fadeTimer = window.setTimeout(() => root.classList.remove('theme-fade'), 450)
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#f3f6fc' : '#080d18')
  listeners.forEach((l) => l())
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
  apply(theme)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Follow the system setting until the visitor picks a theme themselves.
  const onSystem = () => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(KEY)
    } catch {
      // ignore
    }
    if (!stored) apply(media?.matches ? 'light' : 'dark')
  }
  media?.addEventListener('change', onSystem)
  return () => {
    listeners.delete(listener)
    media?.removeEventListener('change', onSystem)
  }
}

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, current, () => 'dark' as Theme)
  return [theme, () => setTheme(theme === 'light' ? 'dark' : 'light')]
}
