'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { NameSeal } from './SectionSeal'
import { stringAt } from './stringMotion'
import styles from './HeroPortrait.module.css'

const PHOTO_WIDTH = 1598
const PHOTO_HEIGHT = 2400

// The eight nearest strings, traced on the photograph in its own pixels, from the
// front edge back: [x, y] at the nut, then [x, y] where each leaves the frame.
const STRINGS = [
  [1194, 1879, 1598, 1791],
  [1163, 1861, 1598, 1765],
  [1132, 1848, 1598, 1750],
  [1100, 1833, 1598, 1721],
  [1069, 1821, 1598, 1701],
  [1038, 1810, 1598, 1682],
  [1007, 1798, 1598, 1655],
  [1000, 1785, 1598, 1633],
] as const

// On a guzheng, green strings mark the octaves.
const GREEN_STRING = 3

const RING_GAP_MS = 900
// Left alone, the instrument still sounds a quiet note now and then.
const IDLE_NOTE_MS = 9000

// Three ranges of hills behind the portrait, far to near, in azurite and malachite.
const HILLS = [
  'M0 190C40 170 70 120 110 110S170 150 205 140 270 60 320 52 390 110 430 112 490 78 530 74 600 130 650 134 730 118 760 110V300H0Z',
  'M0 230C60 214 90 170 150 168S230 206 280 200 370 140 430 142 520 196 580 190 690 150 760 160V300H0Z',
  'M0 262C80 246 130 220 200 226S330 256 410 244 560 206 640 214 730 232 760 228V300H0Z',
]

type Vibration = { at: number; swing: number; bend: number }

/**
 * The opening portrait. The strings in the photograph answer the pointer: crossing
 * one sets it vibrating, and the red sun behind sends out a single ring.
 *
 * The scene also breathes: the picture swells by about one per cent, the moon
 * answers it and the hills drift. That is all CSS, on layers of its own, and it
 * stops when the portrait is off screen. The photograph itself is never altered.
 */
export function HeroPortrait() {
  const rootRef = useRef<HTMLDivElement>(null)
  const planeRef = useRef<SVGSVGElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const plane = planeRef.current
    const ring = ringRef.current
    if (!root || !plane || !ring) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const groups = Array.from(plane.querySelectorAll('g'))
    const vibrations = new Map<number, Vibration>()
    const timers: number[] = []
    let frame = 0
    let lastRing = -RING_GAP_MS
    let last: { x: number; y: number } | null = null

    const draw = (now: number) => {
      vibrations.forEach(({ at, swing, bend }, index) => {
        const [x1, y1, x2, y2] = STRINGS[index]
        const [blur, line] = groups[index].children
        const { reach, offset } = stringAt(now - at, swing)

        if (reach < .5) {
          vibrations.delete(index)
          groups[index].style.opacity = '0'
          return
        }

        // A string bows most where it was plucked; the blur is the span it sweeps.
        const x = x1 + (x2 - x1) * bend
        const y = y1 + (y2 - y1) * bend
        line.setAttribute('d', `M${x1} ${y1}Q${x} ${y + offset * 2} ${x2} ${y2}`)
        blur.setAttribute('d', `M${x1} ${y1}Q${x} ${y + reach * 2} ${x2} ${y2}Q${x} ${y - reach * 2} ${x1} ${y1}Z`)
        groups[index].style.opacity = String(Math.min(1, reach / 4))
      })
      frame = vibrations.size ? window.requestAnimationFrame(draw) : 0
    }

    const pluck = (index: number, swing: number, bend: number) => {
      vibrations.set(index, { at: window.performance.now(), swing, bend: Math.min(.75, Math.max(.25, bend)) })
      if (!frame) frame = window.requestAnimationFrame(draw)
    }

    const sound = () => {
      const now = window.performance.now()
      if (now - lastRing < RING_GAP_MS) return
      lastRing = now
      ring.animate(
        [{ opacity: .55, scale: 1 }, { opacity: 0, scale: 1.75 }],
        { duration: 1700, easing: 'cubic-bezier(.2, .6, .3, 1)' },
      )
    }

    const toPhoto = (event: PointerEvent) => {
      const rect = plane.getBoundingClientRect()
      return {
        x: ((event.clientX - rect.left) / rect.width) * PHOTO_WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * PHOTO_HEIGHT,
      }
    }

    const heightAt = (index: number, x: number) => {
      const [x1, y1, x2, y2] = STRINGS[index]
      return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1)
    }

    const move = (event: PointerEvent) => {
      const point = toPhoto(event)
      const from = last
      last = point

      if (event.pointerType === 'mouse') {
        const rect = root.getBoundingClientRect()
        root.style.setProperty('--lean-x', ((event.clientX - rect.left) / rect.width - .5).toFixed(3))
        root.style.setProperty('--lean-y', ((event.clientY - rect.top) / rect.height - .5).toFixed(3))
      }
      if (!from) return

      let struck = false
      STRINGS.forEach(([x1, , x2], index) => {
        const x = (from.x + point.x) / 2
        if (x < x1 || x > x2) return
        if ((from.y < heightAt(index, from.x)) === (point.y < heightAt(index, point.x))) return
        pluck(index, Math.min(13, 6 + Math.abs(point.y - from.y) * .12), (x - x1) / (x2 - x1))
        struck = true
      })
      if (struck) sound()
    }

    // A tap has no movement to cross a string with, so it takes the nearest one.
    const press = (event: PointerEvent) => {
      last = toPhoto(event)
      if (event.pointerType === 'mouse') return
      const { x, y } = last
      let nearest = -1
      let distance = 70
      STRINGS.forEach(([x1, , x2], index) => {
        const gap = Math.abs(heightAt(index, x) - y)
        if (x < x1 - 60 || x > x2 || gap >= distance) return
        nearest = index
        distance = gap
      })
      if (nearest < 0) return
      const [x1, , x2] = STRINGS[nearest]
      pluck(nearest, 12, (x - x1) / (x2 - x1))
      sound()
    }

    const leave = () => {
      last = null
      root.style.removeProperty('--lean-x')
      root.style.removeProperty('--lean-y')
    }

    root.addEventListener('pointermove', move)
    root.addEventListener('pointerdown', press)
    root.addEventListener('pointerleave', leave)

    // One soft run across the strings once the portrait has arrived: the only hint
    // that they can be played.
    STRINGS.forEach((_, index) => {
      timers.push(window.setTimeout(() => pluck(STRINGS.length - 1 - index, 7, .45), 1700 + index * 85))
    })
    timers.push(window.setTimeout(sound, 1900))

    const idle = window.setInterval(() => {
      if (!root.hasAttribute('data-awake') || document.hidden || vibrations.size) return
      pluck(Math.floor(Math.random() * STRINGS.length), 5, .3 + Math.random() * .4)
      sound()
    }, IDLE_NOTE_MS)

    const watch = new IntersectionObserver(([entry]) => root.toggleAttribute('data-awake', entry.isIntersecting))
    watch.observe(root)

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      window.clearInterval(idle)
      watch.disconnect()
      window.cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerdown', press)
      root.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={rootRef} className={styles.portrait} data-scroll-media data-scroll-strength="8">
      <span className={styles.moon} aria-hidden="true" />
      <span className={styles.sun} aria-hidden="true" />
      <span ref={ringRef} className={styles.ring} aria-hidden="true" />
      <div className={styles.hills} aria-hidden="true">
        {HILLS.map((path, index) => (
          <svg key={path} viewBox="0 0 760 300" preserveAspectRatio="none">
            <linearGradient id={`hill-${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity=".78" />
              <stop offset=".55" stopColor="currentColor" stopOpacity=".26" />
              <stop offset=".95" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
            <path d={path} fill={`url(#hill-${index})`} />
          </svg>
        ))}
      </div>
      <p className={styles.inscription} aria-hidden="true">
        <span lang="zh-Hans">古筝</span>
        <NameSeal className={styles.signature} />
      </p>
      <div className={styles.photo}>
        <Image
          src="/images/about-portrait.jpg"
          alt="Lijun Zhang in red, playing the guzheng."
          fill
          sizes="(max-width: 760px) 89vw, (max-width: 1440px) 36vw, 520px"
          preload
        />
        <div className={styles.strings} data-drift-with aria-hidden="true">
          <svg ref={planeRef} viewBox={`0 0 ${PHOTO_WIDTH} ${PHOTO_HEIGHT}`}>
            {STRINGS.map((_, index) => (
              <g key={index} className={index === GREEN_STRING ? styles.green : undefined}>
                <path className={styles.blur} />
                <path className={styles.line} />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}
