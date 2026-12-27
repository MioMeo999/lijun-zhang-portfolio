import type { MouseEvent } from 'react'

let carried: HTMLElement | null = null

/**
 * Following a cover into its photo essay keeps the photograph on screen: it moves
 * to its place on the next page while the rest crossfades. The essay's opening
 * photo carries the same name. Browsers without cross-page transitions simply
 * open the page.
 */
export function carryPhotoAcross(event: MouseEvent, photo: HTMLElement | null) {
  if (event.defaultPrevented || !photo) return
  // Only one element may hold the name, including after coming back to this page.
  carried?.style.removeProperty('view-transition-name')
  photo.style.setProperty('view-transition-name', 'essay-photo')
  carried = photo
}
