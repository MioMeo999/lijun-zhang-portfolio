'use client'

import { type RefObject, useEffect } from 'react'

/**
 * One underline for a group of choices that glides between them: it follows the
 * pointer or keyboard focus, and otherwise rests on the current choice. The
 * item's position is handed to CSS as custom properties on the group
 * (`--ink-x`, `--ink-y` for its bottom edge, `--ink-w`), which draws the line.
 */
export function useGlidingMark(
  groupRef: RefObject<HTMLElement | null>,
  item: string,
  /** Selector for the choice the line rests on. */
  currentItem: string,
  /** Changes whenever the current item does. */
  current: string,
) {
  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    let visiting: HTMLElement | null = null

    const place = () => {
      const target = visiting ?? group.querySelector<HTMLElement>(currentItem)
      if (!target) {
        group.removeAttribute('data-lit')
        return
      }
      group.style.setProperty('--ink-x', `${target.offsetLeft}px`)
      group.style.setProperty('--ink-y', `${target.offsetTop + target.offsetHeight}px`)
      group.style.setProperty('--ink-w', `${target.offsetWidth}px`)
      // Settle the position before lighting up, so it appears in place rather
      // than sliding in from wherever it last was.
      if (!group.hasAttribute('data-lit')) {
        void group.offsetWidth
        group.setAttribute('data-lit', '')
      }
    }

    const visit = (event: Event) => {
      visiting = event.target instanceof Element ? event.target.closest<HTMLElement>(item) : null
      place()
    }
    const leave = () => {
      visiting = null
      place()
    }

    place()
    group.addEventListener('pointerover', visit)
    group.addEventListener('focusin', visit)
    group.addEventListener('pointerleave', leave)
    group.addEventListener('focusout', leave)
    window.addEventListener('resize', place)
    void document.fonts.ready.then(place)

    return () => {
      group.removeEventListener('pointerover', visit)
      group.removeEventListener('focusin', visit)
      group.removeEventListener('pointerleave', leave)
      group.removeEventListener('focusout', leave)
      window.removeEventListener('resize', place)
    }
  }, [groupRef, item, currentItem, current])
}
