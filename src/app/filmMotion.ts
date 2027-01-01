const SWEEP: KeyframeAnimationOptions = { duration: 1150, easing: 'cubic-bezier(.42, .04, .14, 1)' }

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Draws one film over another, the way light moves across a wall: a soft edge rises
 * (or falls) through the picture with lamplight along it, while the film underneath
 * sinks away a little and dims.
 *
 * The edge is a mask that never changes. The masked reel travels and the picture inside
 * it travels back by the same distance, so the picture stands still, and the browser
 * only ever moves layers; nothing is repainted. A change can begin while the last is
 * still under way: each is a wave of its own, and the newest is on top.
 */
export function drawOver(
  { arriving, leaving, light, rising, quick }:
  { arriving: HTMLElement; leaving: HTMLElement | null; light: HTMLElement | null; rising: boolean; quick?: boolean },
) {
  if (calm()) return arriving.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease' }).finished
  const film = arriving.firstElementChild as HTMLElement
  const timing = quick ? { ...SWEEP, duration: 760 } : SWEEP
  const from = rising ? 1 : -1

  for (const old of [arriving, film]) old.getAnimations().forEach((animation) => animation.cancel())
  arriving.dataset.arriving = ''
  const sweep = arriving.animate({ transform: [`translateY(${from * 75}%)`, 'none'] }, timing)
  film.animate({ transform: [`translateY(${from * -150}%)`, 'none'] }, timing)

  leaving?.firstElementChild?.animate({ transform: ['none', `translateY(${from * -5}%)`] }, timing)
  leaving?.animate({ opacity: [1, .3] }, timing)

  if (light) {
    light.toggleAttribute('data-falling', !rising)
    light.getAnimations().forEach((animation) => animation.cancel())
    light.animate({ transform: [`translateY(${from * 75}%)`, 'none'] }, timing)
    light.animate({ opacity: [0, 1, .9, 0], offset: [0, .12, .5, .92] }, { duration: timing.duration, easing: 'linear' })
  }

  return sweep.finished.then((animation) => {
    delete arriving.dataset.arriving
    return animation
  })
}

/** Where a picture lies, as a transform of something else that shows the same picture. */
export function laidOver(element: HTMLElement, picture: HTMLElement): Keyframe {
  const at = element.getBoundingClientRect()
  const to = picture.getBoundingClientRect()
  const scale = Math.max(to.width / at.width, to.height / at.height)
  const x = to.left + to.width / 2 - at.left - at.width / 2
  const y = to.top + to.height / 2 - at.top - at.height / 2
  // A thumbnail is not as wide as a film: what it crops is cropped here too.
  const sides = Math.max(0, (at.width - to.width / scale) / 2)
  const ends = Math.max(0, (at.height - to.height / scale) / 2)
  return {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    ...(sides > 2 || ends > 2 ? { clipPath: `inset(${ends}px ${sides}px)` } : {}),
  }
}
