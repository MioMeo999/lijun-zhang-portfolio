'use client'

import { type CSSProperties, type PointerEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'
import {
  archiveKinds,
  type ArchiveKind,
  engagementRole,
  formatLongDate,
  keepSeparators,
  mainKind,
  openingSentence,
  photoPosition,
  silkOf,
} from './archiveShared'
import bridge from './assets/bridge.webp'
import head from './assets/head.webp'
import tail from './assets/tail.webp'
import { isOctave, STAGES, type StageSize, STRING_COUNT } from './guzheng'
import { EventSeal } from './SectionSeal'
import { stringAt } from './stringMotion'
import styles from './ArchiveStrings.module.css'
import page from './page.module.css'

export type ArchiveFilter = ArchiveKind | 'all'

const GLISSANDO_STEP_MS = 42
// A pointer on its way across the strings doesn't stop at each one, so the
// photograph waits until it has.
const DWELL_MS = 90
// Five strings make an octave, and a string sets its octaves trembling with it.
const OCTAVE = 5
const WAVE_MS = 520

const LEAF_SIZES = '(max-width: 800px) 92vw, 42vw'

const NARROW = '(max-width: 600px)'
const MEDIUM = '(max-width: 1050px)'

function watchStage(update: () => void) {
  const queries = [NARROW, MEDIUM].map((query) => window.matchMedia(query))
  queries.forEach((query) => query.addEventListener('change', update))
  return () => queries.forEach((query) => query.removeEventListener('change', update))
}

function useStage() {
  const size = useSyncExternalStore<StageSize>(
    watchStage,
    () => (window.matchMedia(NARROW).matches ? 'narrow' : window.matchMedia(MEDIUM).matches ? 'medium' : 'wide'),
    () => 'wide',
  )
  return STAGES[size]
}

type Ringing = { at: number; swing: number; bend: number }

/** Which event the leaf opens on: a notable one that the scrolls below don't already lead with. */
function openingString(strung: ArchiveEngagement[], filter: ArchiveFilter, onWall: number) {
  const kind = archiveKinds.find(({ id }) => id === filter)
  const held = strung.map((item, index) => ({ item, index })).filter(({ item }) => !kind || kind.holds(item))
  const behind = held.slice(kind ? 3 : onWall)
  return (behind.find(({ item }) => item.highlight) ?? behind[0] ?? held[0]).index
}

/**
 * The archive on the strings of a guzheng. Twenty-one strings hold the twenty-one
 * latest events, newest first as on the wall below, each on a plain bridge. Only the
 * string being played takes colour: that of its kind of work. The event on the string being played is laid out beneath it as an
 * album leaf; choosing a kind of work sounds the strings that belong to it and
 * sorts the scrolls below.
 *
 * The strings are for the pointer and are hidden from screen readers. The leaf
 * and its two arrows do the same job for everyone.
 */
export function ArchiveStrings({
  indexView,
  items,
  onWall,
  filter,
  onFilter,
  onOpen,
}: {
  indexView: boolean
  /** Newest first, as the scrolls are. */
  items: ArchiveEngagement[]
  /** How many of them the wall shows before it is expanded. */
  onWall: number
  filter: ArchiveFilter
  onFilter: (filter: ArchiveFilter) => void
  onOpen: (item: ArchiveEngagement, trigger: HTMLElement | null) => void
}) {
  const stage = useStage()
  const boardRef = useRef<HTMLDivElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  const pathsRef = useRef<(SVGPathElement | null)[]>([])
  const wavesRef = useRef<SVGGElement>(null)
  const ringing = useRef(new Map<number, Ringing>())
  const frame = useRef(0)
  const dwell = useRef<number | undefined>(undefined)
  const last = useRef<{ x: number; y: number } | null>(null)
  const pointerType = useRef('mouse')

  const strung = items.slice(0, STRING_COUNT)
  const kind = archiveKinds.find(({ id }) => id === filter)
  // The string being played, and the event on the leaf, which follows a moment later.
  const [held, setHeld] = useState(() => openingString(strung, filter, onWall))
  const [leaf, setLeaf] = useState<{ index: number; previous?: number }>({ index: held })

  const hold = (index: number, wait = 0) => {
    setHeld(index)
    window.clearTimeout(dwell.current)
    const turn = () => setLeaf((now) => (now.index === index ? now : { index, previous: now.index }))
    if (wait) dwell.current = window.setTimeout(turn, wait)
    else turn()
  }
  useEffect(() => () => window.clearTimeout(dwell.current), [])

  const pluck = useCallback((index: number, swing: number, bend = .42, wait = 0) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ringing.current.set(index, { at: window.performance.now() + wait, swing, bend })
    if (frame.current) return

    const draw = (now: number) => {
      ringing.current.forEach(({ at, swing: from, bend: where }, string) => {
        if (now < at) return
        // Low strings swing wider, slower and for longer.
        const depth = 1 - string / (STRING_COUNT - 1)
        const { reach, offset } = stringAt(now - at, from * (.7 + depth * .6), 340 + depth * 300, 58 + depth * 44)
        const still = reach < .25
        if (still) ringing.current.delete(string)
        pathsRef.current[string]?.setAttribute('d', still ? stage.path(string) : stage.path(string, offset, where))
      })
      frame.current = ringing.current.size ? window.requestAnimationFrame(draw) : 0
    }
    frame.current = window.requestAnimationFrame(draw)
  }, [stage])

  useEffect(() => {
    const sounding = ringing.current
    return () => {
      window.cancelAnimationFrame(frame.current)
      frame.current = 0
      sounding.clear()
    }
  }, [stage])

  /** Plays a string by hand: a glint runs both ways along it, and its octaves answer. */
  const strike = (index: number, swing: number, x: number) => {
    pluck(index, swing, bendAt(index, x))
    for (const octave of [index - OCTAVE, index + OCTAVE]) {
      if (strung[octave] && !ringing.current.has(octave)) pluck(octave, swing * .24, .5, 70)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    stage.waves(index, x).forEach((path, way) => {
      const wave = wavesRef.current?.children[way]
      wave?.getAnimations().forEach((running) => running.cancel())
      wave?.setAttribute('d', path)
      wave?.animate(
        { strokeDashoffset: [.16, -1], opacity: [.95, .95, 0] },
        { duration: WAVE_MS, easing: 'cubic-bezier(.3, .5, .5, 1)' },
      )
    })
  }

  // One run across the strings, low to high, as they come into view.
  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      stage.strings.forEach((_, index) => pluck(index, 4.5, .42, 380 + index * GLISSANDO_STEP_MS))
    }, { threshold: .6 })
    observer.observe(board)
    return () => observer.disconnect()
  }, [pluck, stage])

  const choose = (next: ArchiveFilter) => {
    const chosen = archiveKinds.find(({ id }) => id === next)
    let place = 0
    if (!indexView) {
      strung.forEach((item, index) => {
        if (!chosen || chosen.holds(item)) pluck(index, 5, .42, place++ * GLISSANDO_STEP_MS)
      })
    }
    hold(openingString(strung, next, onWall))
    onFilter(next)
  }

  /** The nearest string on either side that belongs to the chosen kind of work. */
  const neighbour = (step: 1 | -1) => {
    for (let index = held + step; index >= 0 && index < strung.length; index += step) {
      if (!kind || kind.holds(strung[index])) return index
    }
  }
  const go = (index: number | undefined) => {
    if (index === undefined) return
    pluck(index, 6)
    hold(index)
  }

  const locate = (pointer: PointerEvent) => {
    const board = boardRef.current!.getBoundingClientRect()
    const scale = stage.width / board.width
    return { x: (pointer.clientX - board.left) * scale, y: (pointer.clientY - board.top) * scale }
  }

  const nearest = (distance: (index: number) => number) => {
    let best = held
    let closest = Infinity
    strung.forEach((item, index) => {
      if (kind && !kind.holds(item)) return
      const gap = distance(index)
      if (gap < closest) {
        best = index
        closest = gap
      }
    })
    return best
  }

  const bendAt = (index: number, x: number) => {
    const { top, end } = stage.strings[index]
    return Math.min(.8, Math.max(.2, (x - top[0]) / (end[0] - top[0])))
  }

  const move = (pointer: PointerEvent) => {
    const from = last.current
    const to = locate(pointer)
    last.current = to

    if (pointer.pointerType !== 'mouse') {
      // A finger is wider than the gaps between strings, so it reads the bridges.
      if (from) touch(to.x)
      return
    }

    const close = nearest((index) => Math.abs(stage.heightAt(index, to.x) - to.y))
    if (Math.abs(stage.heightAt(close, to.x) - to.y) < 14 && close !== held) hold(close, DWELL_MS)
    if (!from) return
    strung.forEach((_, index) => {
      if (kind && !kind.holds(strung[index])) return
      if ((from.y < stage.heightAt(index, from.x)) === (to.y < stage.heightAt(index, to.x))) return
      strike(index, Math.min(6.5, 3.5 + Math.abs(to.y - from.y) * .06), to.x)
    })
  }

  const touch = (x: number) => {
    const close = nearest((index) => Math.abs(stage.strings[index].top[0] - x))
    if (close === held) return
    pluck(close, 6)
    hold(close, DWELL_MS)
  }

  const event = strung[leaf.index]
  const [newer, earlier] = [neighbour(-1), neighbour(1)]

  return (
    <div className={styles.instrument} data-index={indexView ? '' : undefined}>
      <div className={styles.top}>
        <div className={styles.keys} role="group" aria-label="Filter events by kind of work">
          <button type="button" aria-pressed={filter === 'all'} onClick={() => choose('all')}>
            All events <small>{items.length}</small>
          </button>
          {archiveKinds.map(({ id, name, holds }) => (
            <button
              type="button"
              key={id}
              data-kind={id}
              aria-pressed={filter === id}
              onClick={() => choose(filter === id ? 'all' : id)}
            >
              <svg viewBox="0 0 14 15" aria-hidden="true"><path d="M5.6.5h2.8c0 3 .4 4.700 1.900 6.700 1.500 1.900 2.200 3.200 2.200 4.900 0 1 .3 1.700.8 2.400H9c.3-2.400-.5-4.300-2-5.900-1.500 1.600-2.300 3.500-2 5.900H.7c.5-.7.8-1.400.8-2.400 0-1.700.7-3 2.200-4.900C5.200 5.200 5.600 3.500 5.600.5Z" /></svg>
              {name} <small>{items.filter(holds).length}</small>
            </button>
          ))}
        </div>
        <p className={styles.hint} aria-hidden="true" data-reveal="copy">
          <span className={styles.forMouse}>Play the strings to leaf through my events</span>
          <span className={styles.forTouch}>Slide along the bridges to leaf through my events</span>
        </p>
      </div>

      <div className={styles.stage} aria-hidden="true" data-reveal="visual">
        <div
          ref={boardRef}
          className={styles.board}
          onPointerDown={(pointer) => {
            pointerType.current = pointer.pointerType
            last.current = locate(pointer)
            if (pointer.pointerType !== 'mouse') touch(last.current.x)
          }}
          onPointerMove={move}
          onPointerLeave={() => { last.current = null }}
          onPointerCancel={() => { last.current = null }}
          onClick={() => {
            // On a touch screen a tap plays the string and turns to its leaf, which opens it.
            if (pointerType.current === 'mouse') onOpen(strung[held], openRef.current)
          }}
        >
          <svg className={styles.bridges} viewBox={`0 0 ${stage.width} ${stage.height}`}>
            <image href={tail.src} {...stage.tail} />
            {stage.head && <image href={head.src} {...stage.head} />}
            {strung.map((item, index) => {
              const { foot: [x, y], size } = stage.strings[index]
              return (
                <g key={item.id} transform={`translate(${x} ${y}) scale(${size})`}>
                  <g
                    className={styles.bridge}
                    data-held={index === held ? '' : undefined}
                    data-muted={kind && !kind.holds(item) ? '' : undefined}
                  >
                    <image href={bridge.src} {...stage.sprite} />
                  </g>
                </g>
              )
            })}
          </svg>
          <svg className={styles.strings} viewBox={`0 0 ${stage.width} ${stage.height}`}>
            {strung.map((item, index) => (
              <path
                key={item.id}
                ref={(path) => { pathsRef.current[index] = path }}
                d={stage.path(index)}
                data-kind={kind ? kind.id : mainKind(item)}
                data-octave={isOctave(index) ? '' : undefined}
                data-muted={kind && !kind.holds(item) ? '' : undefined}
                data-held={index === held ? '' : undefined}
                style={{ strokeWidth: 1.5 - index * .03 }}
              />
            ))}
            <g ref={wavesRef} className={styles.waves}>
              <path pathLength={1} />
              <path pathLength={1} />
            </g>
          </svg>
          <svg className={styles.windings} viewBox={`0 0 ${stage.width} ${stage.height}`}>
            <path d={stage.windings} />
          </svg>
        </div>
      </div>

      <div className={styles.leaf} data-kind={mainKind(event)} data-silk={silkOf(event)} data-reveal="visual">
        <button
          type="button"
          className={styles.picture}
          data-wash="leaf"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => onOpen(event, openRef.current)}
        >
          {/* The photograph being left stays underneath while the next one soaks through it. */}
          {[leaf.previous, leaf.index].map((index) => index !== undefined && (
            <Image
              key={strung[index].id}
              src={strung[index].images[0]}
              alt=""
              fill
              sizes={LEAF_SIZES}
              data-turning={leaf.previous !== undefined && index === leaf.index ? '' : undefined}
              style={{
                objectPosition: photoPosition(strung[index]),
                '--from': `${(index / (strung.length - 1)) * 100}%`,
              } as CSSProperties}
            />
          ))}
        </button>
        <div className={styles.text}>
          <div className={page.srOnly} role="status">{event.event}, {formatLongDate(event.date)}</div>
          <div key={event.id} className={styles.story}>
            <p className={styles.date}><time dateTime={event.date}>{formatLongDate(event.date)}</time></p>
            <h3>{keepSeparators(event.event)}</h3>
            {event.modalCopy && <p className={styles.subtitle}>{event.modalCopy.subtitle}</p>}
            <p className={styles.role}>{keepSeparators(engagementRole(event))}</p>
            {event.highlight && <p className={styles.highlight}>{event.highlight}</p>}
            {event.modalCopy && <p className={styles.description}>{openingSentence(event.modalCopy.description)}</p>}
            <EventSeal id={event.id} className={styles.seal} />
          </div>
          <div className={styles.turn}>
            <button
              ref={openRef}
              type="button"
              className={styles.open}
              aria-haspopup="dialog"
              aria-label={`See this event, ${event.event}`}
              onClick={(click) => onOpen(event, click.currentTarget)}
            >
              See this event
            </button>
            {/* aria-disabled rather than disabled, so reaching an end doesn't drop the focus. */}
            <button type="button" aria-label="Newer event" aria-disabled={newer === undefined} onClick={() => go(newer)}>
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Earlier event" aria-disabled={earlier === undefined} onClick={() => go(earlier)}>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
