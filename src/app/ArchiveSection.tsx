'use client'

import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { type ArchiveEngagement, engagementArchive } from '@/data/portfolioEngagements'
import { ArchiveMemoirModal, type ArchiveMemoirModalHandle } from './ArchiveMemoirModal'
import { type ArchiveFilter, ArchiveStrings } from './ArchiveStrings'
import {
  archiveKinds,
  engagementRole,
  formatEngagementDate,
  keepSeparators,
  kindsOf,
  mainKind,
  preloadMemoirImage,
  wideArchiveImages,
} from './archiveShared'
import { carryPhotoAcross } from './photoTransition'
import { SectionSeal } from './SectionSeal'
import styles from './ArchiveSection.module.css'
import page from './page.module.css'

const items = [...engagementArchive].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
)
// An even count keeps the two-column phone grid square at the bottom, and ten
// cards close the last row of the twelve-column desktop grid.
const PREVIEW_COUNT = 10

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

const imagePositions: Record<string, string> = {
  'dragon-boat-festival-2026': 'center 44%',
  'summer-celebration-2026': 'center 46%',
  'sonic-belonging-2026': 'center 70%',
  'manchester-mid-autumn-2026': '36% center',
  'york-new-student-welcome-2026': '43% center',
  '19': 'center 30%',
  '6': 'center 42%',
  '8': 'center 42%',
  '9': 'center 30%',
  '12': 'center 44%',
  '13': 'center 28%',
}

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
  if (index === 7 || index === 9) return { cols: 4, ratio: '1' }
  return shape
}

/**
 * The tag wall. Each event hangs from its own cord like a small scroll; the
 * instrument above it (ArchiveStrings) sorts them by kind of work.
 */
export function ArchiveSection() {
  const [filter, setFilter] = useState<ArchiveFilter>('all')
  const [expanded, setExpanded] = useState(false)
  const gridRef = useRef<HTMLDivElement>(null)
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
    if (!grid) return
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
    if (!grid) return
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
  }, [balanceRows])

  // Before the browser paints a new selection: settle the layout, then let the
  // cards on screen swing in from their cords, one after another.
  useLayoutEffect(() => {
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
      .forEach((card, index) => {
        card.getAnimations().forEach((animation) => { if (animation.id === 'hang') animation.cancel() })
        card.animate(
          [
            { opacity: 0, rotate: '-1.1deg', translate: '0 -10px' },
            { opacity: 1, rotate: '.45deg', translate: '0 0', offset: .5 },
            { rotate: '-.15deg', offset: .78 },
            { rotate: '0deg' },
          ],
          { id: 'hang', duration: 720, delay: index * 45, easing: 'cubic-bezier(.3, .6, .35, 1)', fill: 'backwards' },
        )
      })
  }, [filter, expanded, balanceRows])

  const choose = useCallback((next: ArchiveFilter) => {
    rehang.current = true
    setFilter(next)
  }, [])

  const toggle = (byKeyboard: boolean) => {
    setExpanded(!expanded)
    window.requestAnimationFrame(() => {
      if (expanded) {
        // Closing from the far end would leave the reader stranded further down the page.
        toggleRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
      } else if (byKeyboard) {
        gridRef.current?.children[PREVIEW_COUNT]?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
      }
    })
  }

  return (
    <section id="archive" className={`${page.archive} ${styles.archive}`} data-chapter>
      <div className={page.archiveHead}>
        <SectionSeal sign="忆" reading="yì" meaning="to remember" label="Activity archive" />
        <h2 data-reveal="heading">
          <span data-reveal-line>Rooms remembered,</span>
          <em data-reveal-line>in sound and colour.</em>
        </h2>
        <p data-reveal="copy">
          Events I’ve helped organise, workshops I’ve led or joined, and stages I’ve shared
          with other musicians. Each bridge on the strings below is one of them.
        </p>
      </div>

      <figure className={styles.verse} data-reveal="copy">
        <blockquote lang="zh-Hans">一弦一柱思华年</blockquote>
        <figcaption>
          Each string, each bridge, recalls the bright years.
          <small>Li Shangyin, Tang dynasty</small>
        </figcaption>
      </figure>

      <ArchiveStrings
        items={items}
        filter={filter}
        onFilter={choose}
        onOpen={(item) => modalRef.current?.open(item, null)}
      />
      <p className={styles.srOnly} role="status">
        {kind ? `Showing ${sorted.length} events: ${kind.name}` : ''}
      </p>

      <div
        ref={gridRef}
        className={styles.wall}
        data-sorted={kind ? '' : undefined}
        aria-label="Activity archive, newest to oldest"
        role="group"
      >
        {items.map((item, index) => (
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
          <button type="button" className={styles.toggle} onClick={() => choose('all')}>
            Back to all events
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
      <span className={styles.photo} data-photo>
        <Image
          src={item.images[0]}
          alt={item.imageAlt ?? item.event}
          fill
          sizes="(max-width: 560px) 88vw, (max-width: 1050px) 42vw, 31vw"
          loading="lazy"
          style={{ objectPosition: imagePositions[item.id] ?? 'center' }}
        />
      </span>
      <span className={styles.slip}>
        <span className={styles.meta}>
          <time dateTime={item.date}>{formatEngagementDate(item.date)}</time>
          <span className={styles.dots} aria-hidden="true">
            {kindsOf(item).map(({ id }) => <i key={id} data-kind={id} />)}
          </span>
          <span className={styles.number} aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
            {!item.storyHref && <ArrowUpRight size={14} />}
          </span>
        </span>
        <span className={styles.role}>{keepSeparators(engagementRole(item))}</span>
        <strong>{keepSeparators(item.event)}</strong>
        {item.highlight && <em className={styles.highlight}>{item.highlight}</em>}
        <span className={styles.venue}><MapPin size={12} aria-hidden="true" />{item.venue}</span>
        {item.storyHref && (
          <span className={styles.story}>Read the story <ArrowUpRight size={13} aria-hidden="true" /></span>
        )}
      </span>
    </>
  )

  return (
    <article
      className={styles.card}
      data-memoir={item.id}
      data-kind={mainKind(item)}
      data-phone-wide={phoneWideIds.has(item.id) ? '' : undefined}
      data-reveal="visual"
      hidden={hidden}
      style={{ '--cols': cols, '--ratio': ratio } as CSSProperties}
      onPointerEnter={warmPhoto}
      onPointerDown={warmPhoto}
      onFocus={warmPhoto}
    >
      <svg className={styles.cord} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 20 50 1 98 20" />
      </svg>
      <span className={styles.pin} aria-hidden="true" />
      {item.storyHref ? (
        <a
          href={item.storyHref}
          className={styles.entry}
          aria-label={`Read the story of ${item.event}`}
          onClick={(event) => carryPhotoAcross(event, event.currentTarget.querySelector('[data-photo]'))}
        >
          {contents}
        </a>
      ) : (
        <button
          type="button"
          className={styles.entry}
          aria-label={`Open details for ${item.event}`}
          aria-haspopup="dialog"
          onClick={(event) => onOpen(event.currentTarget)}
        >
          {contents}
        </button>
      )}
    </article>
  )
}
