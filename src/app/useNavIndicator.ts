'use client'

import { type RefObject, useEffect } from 'react'

/**
 * One underline for the navigation that glides between links: it rests under the
 * current section and follows the pointer or keyboard focus while either is in
 * the nav. Position is handed to CSS as custom properties on the nav itself.
 */
export function useNavIndicator(navRef: RefObject<HTMLElement | null>, activeSection: string) {
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    let visiting: HTMLElement | null = null

    const place = () => {
      const target = visiting ?? nav.querySelector<HTMLElement>('a[aria-current]')
      if (!target) {
        nav.removeAttribute('data-lit')
        return
      }
      nav.style.setProperty('--ink-x', `${target.offsetLeft}px`)
      nav.style.setProperty('--ink-y', `${target.offsetTop + target.offsetHeight + 6}px`)
      nav.style.setProperty('--ink-w', `${target.offsetWidth}px`)
      // Settle the position before lighting up, so it appears in place rather
      // than sliding in from wherever it last was.
      if (!nav.hasAttribute('data-lit')) {
        void nav.offsetWidth
        nav.setAttribute('data-lit', '')
      }
    }

    const visit = (event: Event) => {
      visiting = event.target instanceof Element ? event.target.closest('a') : null
      place()
    }
    const leave = () => {
      visiting = null
      place()
    }

    place()
    nav.addEventListener('pointerover', visit)
    nav.addEventListener('focusin', visit)
    nav.addEventListener('pointerleave', leave)
    nav.addEventListener('focusout', leave)
    window.addEventListener('resize', place)
    void document.fonts.ready.then(place)

    return () => {
      nav.removeEventListener('pointerover', visit)
      nav.removeEventListener('focusin', visit)
      nav.removeEventListener('pointerleave', leave)
      nav.removeEventListener('focusout', leave)
      window.removeEventListener('resize', place)
    }
  }, [navRef, activeSection])
}
