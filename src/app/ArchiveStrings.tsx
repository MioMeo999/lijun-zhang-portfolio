'use client'

import { type CSSProperties, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'
import { archiveKinds, type ArchiveKind, keepSeparators } from './archiveShared'
import { stringAt } from './stringMotion'
import styles from './ArchiveSection.module.css'

export type ArchiveFilter = ArchiveKind | 'all'

// The height of a string's own drawing, in its viewBox and on screen.
const ROW = 44

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/**
 * The archive as a guzheng: a string for each kind of work, and a bridge on it
 * for every event of that kind, oldest to newest. Choosing a string sorts the
 * cards below; crossing one with the pointer sets it ringing.
 *
 * The board itself is a second way in for the mouse. Everything on it can also be
 * reached through the buttons and the cards, so it is hidden from screen readers.
 */
export function ArchiveStrings({
  items,
  filter,
  onFilter,
  onOpen,
}: {
  /** Newest first, as the cards are. */
  items: ArchiveEngagement[]
  filter: ArchiveFilter
  onFilter: (filter: ArchiveFilter) => void
  onOpen: (item: ArchiveEngagement) => void
}) {
  const boardRef = useRef<HTMLDivElement>(null)
  const pathsRef = useRef<(SVGPathElement | null)[]>([])
  const ringing = useRef(new Map<number, { at: number; swing: number; bend: number }>())
  const frame = useRef(0)
  const lastY = useRef<number | null>(null)
  const [pointed, setPointed] = useState<number | null>(null)

  const timeline = [...items].reverse()
  const slot = (index: number) => ((index + .5) / timeline.length) * 100
  const years = timeline.flatMap((item, index) => {
    const year = item.date.slice(0, 4)
    return index === 0 || timeline[index - 1].date.slice(0, 4) !== year ? [{ year, index }] : []
  })
  const event = pointed === null ? null : timeline[pointed]

  const pluck = useCallback((row: number, swing: number, bend: number) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ringing.current.set(row, { at: window.performance.now(), swing, bend })
    if (frame.current) return

    const draw = (now: number) => {
      ringing.current.forEach(({ at, swing: from, bend: x }, index) => {
        const path = pathsRef.current[index]
        const { reach, offset } = stringAt(now - at, from)
        const still = reach < .3
        if (still) ringing.current.delete(index)
        path?.setAttribute('d', `M0 ${ROW / 2}Q${x * 1000} ${ROW / 2 + (still ? 0 : offset * 2)} 1000 ${ROW / 2}`)
      })
      frame.current = ringing.current.size ? window.requestAnimationFrame(draw) : 0
    }
    frame.current = window.requestAnimationFrame(draw)
  }, [])

  useEffect(() => () => window.cancelAnimationFrame(frame.current), [])

  const choose = (next: ArchiveFilter) => {
    archiveKinds.forEach(({ id }, row) => {
      if (next === 'all' || next === id) pluck(row, next === 'all' ? 3.5 : 6, .3)
    })
    onFilter(next)
  }

  const locate = (pointer: PointerEvent) => {
    const board = boardRef.current!.getBoundingClientRect()
    const x = Math.min(.999, Math.max(0, (pointer.clientX - board.left) / board.width))
    return { x, y: pointer.clientY - board.top }
  }

  const move = (pointer: PointerEvent) => {
    if (pointer.pointerType !== 'mouse') return
    const { x, y } = locate(pointer)
    const from = lastY.current
    lastY.current = y
    setPointed(Math.floor(x * timeline.length))
    if (from === null) return
    archiveKinds.forEach((_, row) => {
      const string = row * ROW + ROW / 2
      if ((from < string) !== (y < string)) pluck(row, 5, Math.min(.8, Math.max(.2, x)))
    })
  }

  return (
    <div className={styles.instrument} data-reveal="visual">
      <div className={styles.keys} role="group" aria-label="Sort the archive by kind of work">
        <button type="button" aria-pressed={filter === 'all'} onClick={() => choose('all')}>
          <span>All events</span>
          <small>{items.length}</small>
        </button>
        {archiveKinds.map((kind) => (
          <button
            type="button"
            key={kind.id}
            data-kind={kind.id}
            aria-pressed={filter === kind.id}
            onClick={() => choose(filter === kind.id ? 'all' : kind.id)}
          >
            <i aria-hidden="true" />
            <span>{kind.name}</span>
            <small>{items.filter(kind.holds).length}</small>
          </button>
        ))}
      </div>

      <div className={styles.soundboard} aria-hidden="true">
        <div className={styles.years}>
          {years.map(({ year, index }) => (
            <span key={year} style={{ left: `${slot(index)}%` }}>{year}</span>
          ))}
          {event && (
            <span
              className={styles.eventSlip}
              style={{ left: `${slot(pointed!)}%`, translate: `-${slot(pointed!)}% 0` }}
            >
              {keepSeparators(event.event)} <small>{longDate.format(new Date(event.date))}</small>
            </span>
          )}
        </div>
        <div
          ref={boardRef}
          className={styles.strings}
          onPointerMove={move}
          onPointerLeave={() => {
            lastY.current = null
            setPointed(null)
          }}
          onClick={(click) => {
            // A finger covers several bridges; on touch screens the cards do this.
            if (event && click.detail) onOpen(event)
          }}
        >
          {event && <span className={styles.plumb} style={{ left: `${slot(pointed!)}%` }} />}
          {archiveKinds.map((kind, row) => (
            <div
              className={styles.string}
              data-kind={kind.id}
              data-muted={filter !== 'all' && filter !== kind.id ? '' : undefined}
              key={kind.id}
            >
              <span className={styles.bridges} style={{ '--n': row } as CSSProperties}>
                {timeline.map((item, index) => kind.holds(item) && (
                  <i
                    key={item.id}
                    data-pointed={index === pointed ? '' : undefined}
                    style={{ left: `${slot(index)}%` }}
                  />
                ))}
              </span>
              <svg viewBox={`0 0 1000 ${ROW}`} preserveAspectRatio="none">
                <path
                  ref={(path) => { pathsRef.current[row] = path }}
                  d={`M0 ${ROW / 2}Q500 ${ROW / 2} 1000 ${ROW / 2}`}
                  style={{ strokeWidth: 1 + row * .3 }}
                />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
