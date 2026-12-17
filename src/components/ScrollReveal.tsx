import { useEffect } from 'react'

/** What fades in as it scrolls into view. Elements already on screen are left alone. */
const REVEAL = 'main section:not([data-no-reveal]), main ul.grid > li, main [data-reveal-item]'
/** Bars and similar that should grow once, when they are seen. */
const GROW = 'main [data-grow]'

/**
 * Scroll animations without touching every page. Pages render lazily and fill in later, so this
 * watches <main> and picks up new elements as they appear. Without JavaScript, or with reduced
 * motion, everything is simply visible.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const main = document.getElementById('content')
    if (!main || !('IntersectionObserver' in window)) return

    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          if ('grow' in el.dataset) el.dataset.grow = 'in'
          else el.dataset.reveal = 'in'
          io.unobserve(el)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    )

    const scan = () => {
      const fold = window.innerHeight * 0.92
      main.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        const { top, bottom } = el.getBoundingClientRect()
        // Already visible (or above the fold after a scroll restore): no animation, no flash.
        if (bottom <= 0 || top < fold) return
        // Cards in a row follow each other.
        const siblings = el.parentElement ? [...el.parentElement.children] : []
        el.style.setProperty('--reveal-delay', `${(siblings.indexOf(el) % 6) * 70}ms`)
        el.dataset.reveal = 'out'
        io.observe(el)
      })
      main.querySelectorAll<HTMLElement>(GROW).forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        el.dataset.grow = 'out'
        io.observe(el)
      })
    }

    scan()
    const mo = new MutationObserver(() => requestAnimationFrame(scan))
    mo.observe(main, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      io.disconnect()
    }
  }, [])

  return null
}
