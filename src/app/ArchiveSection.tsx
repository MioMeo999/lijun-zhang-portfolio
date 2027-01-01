'use client'

import { type CSSProperties, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, Columns3, List } from 'lucide-react'
import { type ArchiveEngagement, engagementArchive } from '@/data/portfolioEngagements'
import { ArchiveMemoirModal, type ArchiveMemoirModalHandle } from './ArchiveMemoirModal'
import { type ArchiveFilter, ArchiveStrings } from './ArchiveStrings'
import {
  archiveKinds,
  engagementRole,
  formatEngagementDate,
  keepSeparators,
  mainKind,
  photoPosition,
  preloadMemoirImage,
  silkOf,
  wideArchiveImages,
} from './archiveShared'
import { carryPhotoAcross } from './photoTransition'
import { EventSeal, SectionSeal } from './SectionSeal'
import styles from './ArchiveSection.module.css'
import page from './page.module.css'

const items = [...engagementArchive].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
)
// An even count keeps the two-column phone grid square at the bottom, and ten
// cards close the last row of the twelve-column desktop grid.
const PREVIEW_COUNT = 10
const years = [...new Set(items.map((item) => item.date.slice(0, 4)))]
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dateRange = [items[items.length - 1], items[0]]
  .map((item) => month.format(new Date(item.date)).replace(' ', '\u00a0'))
  .join(' – ')

const portraitImages = new Set([
  '/images/timeline/echoes-of-the-steppe-2026.jpg',
  '/images/timeline/discover-guzheng-performance-2026.jpg',
  '/images/timeline/wu-fest-acoustic-2025.jpg',
  '/images/timeline/harrogate-grammar-school-2025.jpg',
  '/images/timeline/york-resident-festival-2026.jpg',
  '/images/timeline/world-unite-acoustic-2025.jpg',
  '/images/timeline/sonic-belonging-2026.jpg',
  '/images/timeline/silk-road-workshop-2026.jpg',
])
const largeIds = new Set(['dragon-boat-festival-2026', 'summer-celebration-2026', '6', '8', '12'])
const mediumIds = new Set(['2', '11', '18'])

// Cards that span both phone columns. Keep the preview's wide cards to an even
// position so its last two cards (09, 10) still pair up.
const phoneWideIds = new Set(['6', '8', '12', '18'])

// Two of the preview's scrolls carry a round picture, as fan paintings are mounted.
const moonViews = new Set([7, 9])

/** How many of the twelve columns a card takes, and the shape of its photo. */
function cardShape(item: ArchiveEngagement, index: number) {
  const isWide = wideArchiveImages.has(item.images[0])
  const shape = portraitImages.has(item.images[0])
    ? { cols: 3, ratio: '3 / 4' }
    : largeIds.has(item.id)
      ? { cols: isWide ? 5 : 4, ratio: '3 / 2' }
      : isWide || mediumIds.has(item.id)
        ? { cols: 4, ratio: '3 / 2' }
        : { cols: 3, ratio: '4 / 3' }
  // The last three cards of the preview fill their row.
  if (moonViews.has(index)) return { cols: 4, ratio: '1' }
  return shape
}

const UNROLL_MS = 820
const UNROLL_EASE = 'cubic-bezier(.4, 0, .15, 1)'

/** Lets a scroll down from its rod: the mount is uncovered as its roller descends. */
function unroll(card: HTMLElement, delay: number) {
  const timing: KeyframeAnimationOptions = { id: 'unroll', duration: UNROLL_MS, delay, easing: UNROLL_EASE, fill: 'backwards' }
  card.getAnimations({ subtree: true }).forEach((animation) => { if (animation.id === 'unroll') animation.cancel() })
  card.animate({ opacity: [0, 1] }, { ...timing, duration: 200, easing: 'linear' })
  card.querySelector('[data-mount]')?.animate(
    { clipPath: ['inset(0 -30px 100% -30px)', 'inset(0 -30px -50px -30px)'] },
    timing,
  )
  card.querySelector('[data-roller]')?.animate({ translate: ['0 -100%', '0 0'] }, timing)
}

/**
 * The wall of hanging scrolls, one for each event. The instrument above it
 * (ArchiveStrings) sorts them by kind of work.
 */
export function ArchiveSection() {
  const [filter, setFilter] = useState<ArchiveFilter>('all')
  const [expanded, setExpanded] = useState(false)
  const [indexView, setIndexView] = useState(false)
  const gridRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const modalRef = useRef<ArchiveMemoirModalHandle>(null)
  const rehang = useRef(false)

  const kind = archiveKinds.find(({ id }) => id === filter)
  const sorted = kind ? items.filter(kind.holds) : items
  const isShown = (item: ArchiveEngagement, index: number) =>
    kind ? kind.holds(item) : expanded || index < PREVIEW_COUNT

  /** Gives every card as many grid rows as it is tall, so the columns interlock. */
  const balanceRows = useCallback(() => {
    const grid = gridRef.current
    if (!grid || grid.hidden) return
    if (!grid.hasAttribute('data-balanced')) grid.setAttribute('data-balanced', '')
    const { gridAutoRows, rowGap } = window.getComputedStyle(grid)
    const row = Number.parseFloat(gridAutoRows)
    const gap = Number.parseFloat(rowGap)
    if (!row || Number.isNaN(gap)) return
    const cards = Array.from(grid.children).filter((card): card is HTMLElement => card instanceof HTMLElement && !card.hidden)
    const heights = cards.map((card) => card.offsetHeight)
    const room = window.innerWidth <= 800 ? 20 : 34
    cards.forEach((card, index) => {
      card.style.gridRowEnd = `span ${Math.ceil((heights[index] + room + gap) / (row + gap))}`
    })
  }, [])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid || indexView) return
    let frame = 0
    const schedule = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(balanceRows)
    }
    const observer = new ResizeObserver(schedule)
    Array.from(grid.children).forEach((card) => observer.observe(card))
    void document.fonts.ready.then(schedule)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [balanceRows, indexView, filter, expanded])

  // Before the browser paints a new selection: settle the layout, then let the
  // scrolls on screen down from their rods, one after another.
  useLayoutEffect(() => {
    if (indexView) return
    balanceRows()
    if (!rehang.current) return
    rehang.current = false
    const cards = Array.from(gridRef.current?.children ?? []) as HTMLElement[]
    // They have been asked for, so they no longer wait to be scrolled to.
    cards.forEach((card) => {
      card.setAttribute('data-in', '')
      card.setAttribute('data-done', '')
    })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    cards
      .filter((card) => !card.hidden && card.getBoundingClientRect().top < window.innerHeight)
      .slice(0, 12)
      .forEach((card, index) => unroll(card, index * 55))
  }, [filter, expanded, indexView, balanceRows])

  const choose = useCallback((next: ArchiveFilter) => {
    if (next === filter) return
    rehang.current = true
    setFilter(next)
  }, [filter])

  const returnToControls = () => {
    const controls = controlsRef.current
    controls?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({ preventScroll: true })
    controls?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  const toggle = (byKeyboard: boolean) => {
    setExpanded(!expanded)
    window.requestAnimationFrame(() => {
      if (expanded) {
        // Closing from the far end would leave the reader stranded further down the page.
        toggleRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
      } else {
        const first = gridRef.current?.children[PREVIEW_COUNT]?.querySelector<HTMLElement>('a, button')
        if (byKeyboard) first?.focus({ preventScroll: true })
        first?.scrollIntoView({ block: 'start', behavior: 'instant' })
      }
    })
  }

  return (
    <section id="archive" className={`${page.archive} ${styles.archive}`} data-chapter>
      <div className={page.archiveHead}>
        <SectionSeal sign="纪事" label="Activity archive" />
        <h2 data-reveal="heading">
          <span data-reveal-line>Rooms remembered,</span>
          <em data-reveal-line>in sound and colour.</em>
        </h2>
        <p data-reveal="copy">
          Events I’ve helped organise, workshops I’ve led or joined, and stages I’ve shared
          with other musicians. Each scroll carries a seal of its own, cut with two
          characters that suit the day.
        </p>
      </div>

      <div className={styles.browse} ref={controlsRef}>
        <span>{dateRange}</span>
        <div role="group" aria-label="Archive view">
          <button type="button" aria-pressed={!indexView} onClick={() => setIndexView(false)}>
            <Columns3 size={16} aria-hidden="true" /> Scrolls
          </button>
          <button type="button" aria-pressed={indexView} onClick={() => setIndexView(true)}>
            <List size={17} aria-hidden="true" /> Index
          </button>
        </div>
      </div>
      <ArchiveStrings
        indexView={indexView}
        items={items}
        onWall={PREVIEW_COUNT}
        filter={filter}
        onFilter={choose}
        onOpen={(item, trigger) => modalRef.current?.open(item, trigger)}
      />
      <p className={page.srOnly} role="status">
        {indexView ? 'Index' : 'Scrolls'} · {kind?.name ?? 'All events'} · {kind || indexView || expanded ? sorted.length : Math.min(items.length, PREVIEW_COUNT)} shown
      </p>

      {indexView && (
        <div className={styles.index}>
          {years.map((year) => {
            const entries = sorted.filter((item) => item.date.startsWith(year))
            if (!entries.length) return null
            return (
              <IndexYear key={`${year} ${filter}`} year={year} entries={entries}>
                {(look) => (
                  entries.map((item) => {
                    const details = (
                      <>
                        <time dateTime={item.date}>{dayMonth.format(new Date(item.date))}</time>
                        <EventSeal id={item.id} />
                        <span>
                          <strong>{keepSeparators(item.event)}</strong>
                          <small>{item.venue}</small>
                        </span>
                        <span className={styles.indexRole}>{engagementRole(item)}</span>
                        <ArrowRight size={18} aria-hidden="true" />
                      </>
                    )
                    return (
                      <li
                        key={item.id}
                        data-kind={mainKind(item)}
                        onPointerEnter={(event) => { if (event.pointerType === 'mouse') look(item) }}
                        onFocus={() => look(item)}
                      >
                        {item.storyHref ? (
                          <a href={item.storyHref} tabIndex={0}>{details}</a>
                        ) : (
                          <button type="button" aria-haspopup="dialog" onClick={(event) => modalRef.current?.open(item, event.currentTarget)}>
                            {details}
                          </button>
                        )}
                      </li>
                    )
                  })
                )}
              </IndexYear>
            )
          })}
        </div>
      )}

      <div
        ref={gridRef}
        hidden={indexView}
        className={styles.wall}
        data-sorted={kind ? '' : undefined}
        aria-label="Activity archive, newest to oldest"
        role="group"
      >
        {items.map((item, index) => (index < PREVIEW_COUNT || (!indexView && isShown(item, index))) && (
          <ArchiveCard
            key={item.id}
            item={item}
            index={index}
            hidden={!isShown(item, index)}
            onOpen={(trigger) => modalRef.current?.open(item, trigger)}
          />
        ))}
      </div>

      <div className={styles.foot}>
        <p>{kind ? `${sorted.length} of ${items.length} events` : `${items.length} events · ${dateRange}`}</p>
        {kind ? (
          <button type="button" className={styles.toggle} onClick={() => { choose('all'); returnToControls() }}>
            Back to all events
          </button>
        ) : indexView ? (
          <button type="button" className={styles.toggle} onClick={returnToControls}>
            Back to archive filters ↑
          </button>
        ) : (
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={expanded}
            onClick={(event) => toggle(event.detail === 0)}
          >
            {expanded ? 'Show fewer' : `View all ${items.length} events`}
            <span aria-hidden="true">{expanded ? '−' : '+'}</span>
          </button>
        )}
      </div>

      <ArchiveMemoirModal ref={modalRef} items={sorted} everything={items} />
    </section>
  )
}

function ArchiveCard({
  item,
  index,
  hidden,
  onOpen,
}: {
  item: ArchiveEngagement
  index: number
  hidden: boolean
  onOpen: (trigger: HTMLElement) => void
}) {
  const { cols, ratio } = cardShape(item, index)
  const warmPhoto = item.storyHref ? undefined : () => preloadMemoirImage(item.images[0])
  const contents = (
    <>
      <span className={styles.rod} aria-hidden="true" />
      <span className={styles.mount} data-mount>
        <span className={styles.ribbons} aria-hidden="true"><i /><i /></span>
        <span className={styles.panel}>
          <span className={styles.photo} data-photo>
            <Image
              src={item.images[0]}
              alt={item.imageAlt ?? item.event}
              fill
              sizes={`(max-width: 359px) 90vw, (max-width: 800px) ${phoneWideIds.has(item.id) ? 90 : 43}vw, (max-width: 1050px) 28vw, (min-width: 1823px) 540px, ${cols === 5 ? 37 : 29}vw`}
              loading="lazy"
              style={{ objectPosition: photoPosition(item) }}
            />
          </span>
          <span className={styles.colophon}>
            <span className={styles.meta}>
              <time dateTime={item.date}>{formatEngagementDate(item.date)}</time>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
                {!item.storyHref && <ArrowUpRight size={14} />}
              </span>
            </span>
            <strong>{keepSeparators(item.event)}</strong>
            <span className={styles.role}>{keepSeparators(engagementRole(item))}</span>
            {item.highlight && <em className={styles.highlight}>{item.highlight}</em>}
            <span className={styles.venue}>{item.venue}</span>
            {item.storyHref && (
              <span className={styles.story}>Read the story <ArrowUpRight size={13} aria-hidden="true" /></span>
            )}
            <EventSeal id={item.id} className={styles.seal} />
          </span>
        </span>
      </span>
      <span className={styles.descent} aria-hidden="true" data-roller><i /></span>
    </>
  )

  return (
    <article
      className={styles.card}
      data-memoir={item.id}
      data-kind={mainKind(item)}
      data-silk={silkOf(item)}
      data-moon={moonViews.has(index) ? '' : undefined}
      data-phone-wide={phoneWideIds.has(item.id) ? '' : undefined}
      data-reveal={index < PREVIEW_COUNT ? 'visual' : undefined}
      hidden={hidden}
      style={{ '--cols': cols, '--ratio': ratio } as CSSProperties}
      onPointerEnter={warmPhoto}
      onPointerDown={warmPhoto}
      onFocus={warmPhoto}
    >
      <svg className={styles.cord} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 20 50 1 100 20" />
      </svg>
      <span className={styles.nail} aria-hidden="true" />
      {item.storyHref ? (
        <a
          href={item.storyHref}
          tabIndex={0}
          className={styles.entry}
          onClick={(event) => carryPhotoAcross(event, event.currentTarget.querySelector('[data-photo]'))}
        >
          {contents}
        </a>
      ) : (
        <button
          type="button"
          className={styles.entry}
          aria-haspopup="dialog"
          onClick={(event) => onOpen(event.currentTarget)}
        >
          {contents}
        </button>
      )}
    </article>
  )
}

/**
 * One year of the index. Beside the list stands the photograph of whichever entry is
 * pointed at, so a line of text can be recognised before it is opened.
 */
function IndexYear({
  year,
  entries,
  children,
}: {
  year: string
  entries: ArchiveEngagement[]
  children: (look: (item: ArchiveEngagement) => void) => ReactNode
}) {
  const [{ now, previous }, setGlance] = useState<{ now: ArchiveEngagement; previous?: ArchiveEngagement }>({ now: entries[0] })
  const look = (item: ArchiveEngagement) => (
    setGlance((last) => (last.now.id === item.id ? last : { now: item, previous: last.now }))
  )

  return (
    <section className={styles.year} aria-labelledby={`year-${year}`}>
      <div className={styles.margin}>
        <h3 id={`year-${year}`}>{year}</h3>
        <div className={styles.glance} data-wash="leaf" aria-hidden="true">
          {[previous, now].map((item) => item && (
            <Image
              key={item.id}
              src={item.images[0]}
              alt=""
              fill
              sizes="240px"
              data-arriving={previous && item === now ? '' : undefined}
              style={{ objectPosition: photoPosition(item) }}
            />
          ))}
        </div>
      </div>
      <ol>{children(look)}</ol>
    </section>
  )
}
