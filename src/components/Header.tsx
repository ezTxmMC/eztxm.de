import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { nav, profile } from '@/data/site'

import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors',
    isActive ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg',
  ].join(' ')

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  // The menu is "open for" one path, so navigating anywhere closes it without an effect.
  const [openFor, setOpenFor] = useState<string | null>(null)
  const open = openFor === pathname

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenFor(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={[
        'sticky top-0 z-40 border-b transition-colors',
        scrolled || open
          ? 'border-line bg-bg/85 backdrop-blur-md'
          : 'border-transparent bg-transparent',
      ].join(' ')}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-3" aria-label="ezTxmMC, home">
          <span className="size-10 overflow-hidden rounded-full ring-2 ring-line-strong">
            <img
              src="/img/avatar-head.webp"
              alt=""
              width="40"
              height="40"
              className="size-full object-cover"
            />
          </span>
          <span className="text-lg font-extrabold tracking-tight">{profile.handle}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in a new tab)"
            className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <Icon name="github" size={19} />
          </a>
          <ThemeToggle />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenFor(open ? null : pathname)}
          >
            <Icon name={open ? 'close' : 'menu'} size={21} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="wrap pop pb-4 lg:hidden">
          <ul className="flex flex-col gap-1 border-t border-line pt-3">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={(s) => `${linkClass(s)} block !text-base`}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
