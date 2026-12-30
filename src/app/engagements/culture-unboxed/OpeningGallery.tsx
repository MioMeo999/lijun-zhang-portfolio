'use client'

import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cultureUnboxedImages } from '@/data/cultureUnboxed'
import styles from './story.module.css'

const moments = [
  {
    file: 'conversation.webp',
    alt: 'Lijun Zhang, in red, speaking with two performers beneath the bunting.',
    caption: 'In conversation on stage',
  },
  {
    file: 'morin-khuur.webp',
    alt: 'Lijun and a musician looking at the carved head of a morin khuur.',
    caption: 'A closer look at the morin khuur',
  },
  {
    file: 'woodhouse.webp',
    alt: 'The view from the audience as musicians gather at the front of the hall.',
    caption: 'Inside Woodhouse Community Centre',
  },
]

export function OpeningGallery() {
  const [index, setIndex] = useState(0)
  const frames = useRef<HTMLDivElement>(null)
  const step = useCallback((direction: number) => {
    setIndex(current => (current + direction + moments.length) % moments.length)
  }, [])

  // WebKit doesn't focus a clicked button. Keep arrow keys available after a click.
  const turn = (event: MouseEvent<HTMLButtonElement>, direction: number) => {
    event.currentTarget.focus({ preventScroll: true })
    step(direction)
  }

  useEffect(() => {
    const element = frames.current
    if (!element) return

    let start: Touch | undefined
    const begin = (event: TouchEvent) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined
    }
    const cancel = () => { start = undefined }
    const move = (event: TouchEvent) => {
      if (!start) return
      const dx = Math.abs(event.touches[0].clientX - start.clientX)
      const dy = Math.abs(event.touches[0].clientY - start.clientY)
      if (dy > dx && dy > 8) cancel()
      // A native horizontal fling can swallow the next tap on an arrow.
      if (event.cancelable && dx > 8 && dx > dy * 1.5) event.preventDefault()
    }
    const end = (event: TouchEvent) => {
      if (!start) return
      const dx = event.changedTouches[0].clientX - start.clientX
      const dy = event.changedTouches[0].clientY - start.clientY
      cancel()
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        step(dx < 0 ? 1 : -1)
      }
    }

    element.addEventListener('touchstart', begin, { passive: true })
    element.addEventListener('touchmove', move, { passive: false })
    element.addEventListener('touchend', end)
    element.addEventListener('touchcancel', cancel)
    return () => {
      element.removeEventListener('touchstart', begin)
      element.removeEventListener('touchmove', move)
      element.removeEventListener('touchend', end)
      element.removeEventListener('touchcancel', cancel)
    }
  }, [step])

  return (
    <figure
      className={styles.gallery}
      aria-label="Culture Unboxed photographs"
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          step(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div ref={frames} className={styles.frames} data-wash="wide">
        {moments.map((moment, i) => (
          <Image
            key={moment.file}
            src={`${cultureUnboxedImages}/${moment.file}`}
            alt={moment.alt}
            aria-hidden={i !== index}
            fill
            sizes="(max-width: 800px) 92vw, (max-width: 1440px) 52vw, 750px"
            preload={i === 0}
          />
        ))}
      </div>
      <figcaption>
        <span aria-live="polite" aria-atomic="true">
          <span className={styles.counter}>0{index + 1} / 0{moments.length}</span>
          {moments[index].caption}
        </span>
        <button type="button" onClick={event => turn(event, -1)} aria-label="Previous photograph">
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={event => turn(event, 1)} aria-label="Next photograph">
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </figcaption>
    </figure>
  )
}
