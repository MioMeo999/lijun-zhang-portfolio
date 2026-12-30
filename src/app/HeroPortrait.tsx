'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import heroFar from './assets/hero-far.webp'
import heroNear from './assets/hero-near.webp'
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

type Vibration = { at: number; swing: number; bend: number }

/**
 * The opening portrait. The strings in the photograph answer the pointer: crossing
 * one sets it vibrating, and the gold sun behind sends out a single ring.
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return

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
      if (reduced.matches) return
      vibrations.set(index, { at: window.performance.now(), swing, bend: Math.min(.75, Math.max(.25, bend)) })
      if (!frame) frame = window.requestAnimationFrame(draw)
    }

    const sound = () => {
      if (reduced.matches) return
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
      if (reduced.matches) return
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
    <div ref={rootRef} className={styles.portrait}>
      <span className={styles.moon} aria-hidden="true" />
      <span className={styles.sun} aria-hidden="true" />
      <span ref={ringRef} className={styles.ring} aria-hidden="true" />
      <div className={styles.hills} aria-hidden="true">
        <Image src={heroFar} alt="" sizes="(max-width: 760px) 124vw, 820px" loading="eager" />
        <Image src={heroNear} alt="" sizes="(max-width: 760px) 124vw, 820px" loading="eager" />
      </div>
      <svg className={styles.river} viewBox="0 0 330 108" aria-hidden="true" fill="currentColor">
        {/* A punt, a pole and their broken reflections in the foreground. */}
        <g stroke="currentColor" strokeLinecap="round" fill="none">
          <path d="M3 74q32-1 62 0m-26 3h51m40 0h23m-97 5q51 1 105-1m-26 5h48m-91 4h36m85-16h99M155 68l72-1m7 3h25" opacity=".42" strokeWidth=".8" />
          <path d="M92 74h41m-30 3h21m-6 3h-10m-36-1h17" opacity=".7" />
        </g>
        <path d="M67 62q30 8 87 3l-11 6q-32 3-63-1zM110 64l-2-5 1-8 5-5 4 1-2 8 4 9-4 1-4-6-1 6z" />
        <path d="M116 51l8 1 3-3 1 1-3 5-10-1zM111 43l6-4 6 5zM115 44h5q-1 6-5 2zM122 42l1-1 20 39z" />
        <path d="M78 63q1-10 8-10h9q6 0 7 12l-20-1z" opacity=".7" />
      </svg>
      <p className={styles.inscription} aria-hidden="true">
        <span lang="zh-Hans">古筝</span>
        <NameSeal className={styles.signature} />
      </p>
      <div className={styles.photo} data-scroll-media data-scroll-strength="8">
        <Image
          src="/images/about-portrait.jpg"
          alt="Lijun Zhang in red, playing the guzheng."
          fill
          sizes="(max-width: 760px) 100vw, (max-width: 1440px) 42vw, 614px"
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
