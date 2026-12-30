'use client'

import {
  type CSSProperties,
  type Ref,
  type RefObject,
  type TouchEvent,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, Play, X } from 'lucide-react'
import { archiveSeals } from '@/data/archiveSeals'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'
import {
  describeEngagement,
  engagementRole,
  formatLongDate,
  keepSeparators,
  mainKind,
  MEMOIR_MODAL_SIZES,
  photoPosition,
  photoRatio,
  preloadMemoirImage,
  silkOf,
} from './archiveShared'
import { EventSeal } from './SectionSeal'
import { useDialogMotion } from './useDialogMotion'
import styles from './ArchiveMemoirModal.module.css'

export type ArchiveMemoirModalHandle = {
  open: (item: ArchiveEngagement, trigger: HTMLElement | null) => void
}

type OpenMemoir = { engagement: ArchiveEngagement; previous?: ArchiveEngagement }

const SWIPE_PX = 45
// Where there is room beside the photograph to unroll it further.
const WIDE_SCREEN = '(min-width: 801px) and (min-height: 561px)'
const WIDE_SIZES = '1120px'

// The card's thumbnail stands in until the full photo arrives, if the card has loaded one.
const thumbnailOf = (engagement: ArchiveEngagement) =>
  document.querySelector<HTMLImageElement>(`[data-memoir="${engagement.id}"] img`)?.currentSrc ?? ''

/**
 * The dialog owns its own state and lives apart from the page, so opening it
 * re-renders only this subtree rather than the whole portfolio. `items` is the
 * archive in the order it is shown, which the reader can step through.
 */
export function ArchiveMemoirModal({
  ref,
  items,
  everything,
}: {
  ref: Ref<ArchiveMemoirModalHandle>
  items: ArchiveEngagement[]
  /** The whole archive, stepped through when an event outside `items` is opened. */
  everything: ArchiveEngagement[]
}) {
  const { item, isClosing, open, swap, close, dialogRef, closeButtonRef } =
    useDialogMotion<OpenMemoir>()

  useImperativeHandle(
    ref,
    () => ({ open: (engagement, trigger) => open({ engagement }, trigger) }),
    [open],
  )

  if (!item) return null

  return (
    <MemoirDialog
      item={item}
      items={items.includes(item.engagement) ? items : everything}
      isClosing={isClosing}
      close={close}
      show={(engagement) => swap({ engagement, previous: item.engagement })}
      dialogRef={dialogRef}
      closeButtonRef={closeButtonRef}
    />
  )
}

/**
 * An event as a handscroll. The two rollers part and the scroll opens between
 * them: the photograph on the same silk its scroll is mounted on, then
 * the paper joined after it, where the colophon and the seal go. On a phone it is
 * a hanging scroll and unrolls downwards. Stepping to another event rolls on in
 * the direction of travel, and the rollers turn with it. A landscape photograph can be
 * unrolled across the whole scroll to look at it closely.
 */
function MemoirDialog({
  item: { engagement, previous },
  items,
  isClosing,
  close,
  show,
  dialogRef,
  closeButtonRef,
}: {
  item: OpenMemoir
  items: ArchiveEngagement[]
  isClosing: boolean
  close: () => void
  show: (engagement: ArchiveEngagement) => void
  dialogRef: RefObject<HTMLDivElement | null>
  closeButtonRef: RefObject<HTMLButtonElement | null>
}) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  // The event whose entrance has played out; until then the one being left stays beneath it.
  const [settled, setSettled] = useState<string>()
  // The event whose photograph has been unrolled over the words.
  const [wide, setWide] = useState<string>()
  const index = items.indexOf(engagement)
  const newer = items[index - 1]
  const earlier = items[index + 1]
  const direction = previous && items.indexOf(previous) > index ? -1 : 1

  useLayoutEffect(() => {
    sheetRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [engagement])

  // The enlarged image is measured for a particular viewport. Never carry those
  // dimensions across a rotation, or leave the text inert on a smaller screen.
  useEffect(() => {
    if (!wide) return
    const reset = () => setWide(undefined)
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [wide])

  // Its neighbours are the likeliest next request.
  useEffect(() => {
    if (newer) preloadMemoirImage(newer.images[0])
    if (earlier) preloadMemoirImage(earlier.images[0])
  }, [newer, earlier])

  const step = (to: ArchiveEngagement | undefined) => {
    if (!to || isClosing) return
    if (sheetRef.current?.contains(document.activeElement)) sheetRef.current.focus({ preventScroll: true })
    setWide(undefined)
    show(to)
  }

  const endSwipe = (event: TouchEvent) => {
    const from = touchStart.current
    touchStart.current = null
    if (!from) return
    const dx = event.changedTouches[0].clientX - from.x
    const dy = event.changedTouches[0].clientY - from.y
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? earlier : newer)
  }

  return (
    <div
      ref={dialogRef}
      className={styles.dialog}
      data-closing={isClosing ? '' : undefined}
      data-kind={mainKind(engagement)}
      data-silk={silkOf(engagement)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memoir-modal-title"
      onKeyDown={(event) => {
        // Escape first rolls a widened photograph back, then closes the scroll.
        if (event.key === 'Escape' && wide === engagement.id) {
          event.stopPropagation()
          setWide(undefined)
        }
        if (event.key === 'ArrowLeft') step(newer)
        if (event.key === 'ArrowRight') step(earlier)
      }}
    >
      <button type="button" className={styles.backdrop} onClick={close} tabIndex={-1} aria-label="Close event" />
      <button type="button" className={styles.close} ref={closeButtonRef} onClick={close} aria-label="Close event">
        <X size={20} aria-hidden="true" />
      </button>

      <div className={styles.scroll} style={{ '--wind': index } as CSSProperties}>
        <div
          ref={sheetRef}
          className={styles.sheet}
          role="region"
          aria-label="Event details"
          tabIndex={0}
          onTouchStart={(event) => {
            const touch = event.touches.length === 1 ? event.touches[0] : null
            touchStart.current = touch && { x: touch.clientX, y: touch.clientY }
          }}
          onTouchEnd={endSwipe}
          onTouchCancel={() => { touchStart.current = null }}
        >
          {previous && settled !== engagement.id && <Leaf key={previous.id} engagement={previous} isLeaving />}
          <Leaf
            key={engagement.id}
            engagement={engagement}
            direction={previous && direction}
            isWide={wide === engagement.id}
            onWiden={() => setWide(wide === engagement.id ? undefined : engagement.id)}
            onSettled={() => setSettled(engagement.id)}
          />
        </div>
        <span className={styles.roller} aria-hidden="true"><i /></span>
        <span className={styles.roller} aria-hidden="true"><i /></span>
      </div>

      <div className={styles.steps}>
        <StepButton to={newer} onStep={step}>
          <ArrowLeft size={17} aria-hidden="true" />
          <span><small>Newer</small>{newer && <strong>{keepSeparators(newer.event)}</strong>}</span>
        </StepButton>
        <span className={styles.count} aria-live="polite" aria-label={`${engagement.event}, ${index + 1} of ${items.length}`}>
          {String(index + 1).padStart(2, '0')} / {items.length}
        </span>
        <StepButton to={earlier} onStep={step}>
          <span><small>Earlier</small>{earlier && <strong>{keepSeparators(earlier.event)}</strong>}</span>
          <ArrowRight size={17} aria-hidden="true" />
        </StepButton>
      </div>
    </div>
  )
}

/** Names the neighbouring event and shows its photograph, so stepping is a choice, not a guess. */
function StepButton({
  to,
  onStep,
  children,
}: {
  to: ArchiveEngagement | undefined
  onStep: (to: ArchiveEngagement | undefined) => void
  children: React.ReactNode
}) {
  return (
    // aria-disabled rather than disabled, so reaching an end doesn't drop the focus.
    <button type="button" onClick={() => onStep(to)} aria-disabled={!to}>
      {to && (
        <Image key={to.id} src={to.images[0]} alt="" width={64} height={48} sizes="64px" style={{ objectPosition: photoPosition(to) }} />
      )}
      {children}
    </button>
  )
}

function Leaf({
  engagement,
  isLeaving = false,
  direction,
  isWide = false,
  onWiden,
  onSettled,
}: {
  engagement: ArchiveEngagement
  isLeaving?: boolean
  /** Which way the reader stepped to get here; undefined when the scroll was just opened. */
  direction?: 1 | -1
  isWide?: boolean
  onWiden?: () => void
  onSettled?: () => void
}) {
  const mountingRef = useRef<HTMLDivElement>(null)
  const resourcesRef = useRef<HTMLUListElement>(null)
  const ratio = photoRatio(engagement)
  const [wideScreen, setWideScreen] = useState(() => window.matchMedia(WIDE_SCREEN).matches)
  const canWiden = !isLeaving && ratio > 1.15 && wideScreen
  useEffect(() => {
    const viewport = window.matchMedia(WIDE_SCREEN)
    const update = () => setWideScreen(viewport.matches)
    viewport.addEventListener('change', update)
    return () => viewport.removeEventListener('change', update)
  }, [])
  const seal = archiveSeals[engagement.id]

  // The photograph is measured where it hangs, then carried to the middle and enlarged.
  const widen = () => {
    const mounting = mountingRef.current
    const photo = mounting?.querySelector<HTMLElement>('[data-wash]')
    const leaf = mounting?.parentElement
    const paper = mounting?.nextElementSibling
    if (!mounting || !photo || !leaf || !paper) return
    const room = paper.getBoundingClientRect().right - mounting.getBoundingClientRect().left
    leaf.style.setProperty('--span', `${room}px`)
    leaf.style.setProperty('--dx', `${room / 2 - photo.offsetLeft - photo.offsetWidth / 2}px`)
    leaf.style.setProperty('--grow', String(Math.min(
      (room - 32) / photo.offsetWidth,
      (mounting.offsetHeight - 24) / photo.offsetHeight,
    )))
    onWiden?.()
  }
  const resources = [
    ...(engagement.storyHref ? [{ label: 'Read the photo essay', href: engagement.storyHref }] : []),
    { label: engagement.linkLabel ?? 'Read the full event', href: engagement.link },
    ...(engagement.videoLink ? [{ label: 'Watch the performance', href: engagement.videoLink, isVideo: true }] : []),
    ...(engagement.externalResources ?? []),
  ]

  const jumpToLinks = () => {
    const list = resourcesRef.current
    const sheet = list?.closest<HTMLElement>('[role="region"]')
    if (!list || !sheet) return
    const offset = list.getBoundingClientRect().top - sheet.getBoundingClientRect().top
    list.querySelector('a')?.focus({ preventScroll: true })
    sheet.scrollTo({
      top: sheet.scrollTop + offset - 14,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <div
      className={styles.leaf}
      data-kind={mainKind(engagement)}
      data-silk={silkOf(engagement)}
      data-stepped={direction && !isLeaving ? '' : undefined}
      data-leaving={isLeaving ? '' : undefined}
      data-wide={isWide ? '' : undefined}
      aria-hidden={isLeaving || undefined}
      inert={isLeaving}
      style={{ '--ratio': ratio, '--from': direction ?? 1 } as CSSProperties}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onSettled?.()
      }}
    >
      <div ref={mountingRef} className={styles.mounting} data-widens={canWiden ? '' : undefined}>
        <MemoirPhoto engagement={engagement} isWide={isWide} onClick={canWiden ? widen : undefined} />
        {canWiden && (
          <button
            type="button"
            className={styles.widen}
            aria-pressed={isWide}
            aria-label="Unroll the photograph"
            onClick={widen}
          >
            {isWide ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className={styles.paper} inert={isWide}>
        <div className={styles.date}>
          <time dateTime={engagement.date}>{formatLongDate(engagement.date)}</time>
          <button type="button" onClick={jumpToLinks}>
            {resources.length} {resources.length === 1 ? 'link' : 'links'}
            <ArrowDown size={14} aria-hidden="true" />
          </button>
        </div>
        <h3 id={isLeaving ? undefined : 'memoir-modal-title'}>{keepSeparators(engagement.event)}</h3>
        {engagement.modalCopy && <p className={styles.subtitle}>{engagement.modalCopy.subtitle}</p>}
        <p className={styles.description}>
          {engagement.modalCopy?.description ?? describeEngagement(engagement.tags)}
        </p>
        <dl className={styles.facts}>
          <div><dt>My part</dt><dd>{keepSeparators(engagementRole(engagement))}</dd></div>
          {engagement.highlight && <div><dt>Of note</dt><dd>{engagement.highlight}</dd></div>}
          <div><dt>Where</dt><dd>{engagement.venue}</dd></div>
        </dl>
        <ul className={styles.resources} ref={resourcesRef}>
          {resources.map(({ label, href, ...resource }) => {
            const isInternal = href.startsWith('/')
            const Icon = 'isVideo' in resource ? Play : isInternal ? ArrowRight : ArrowUpRight
            return (
              <li key={href}>
                <a
                  href={href}
                  tabIndex={0}
                  target={isInternal ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={`${label} for ${engagement.event}${isInternal ? '' : ' (opens in a new tab)'}`}
                >
                  {label} <Icon size={15} aria-hidden="true" />
                </a>
              </li>
            )
          })}
        </ul>
        {seal && (
          <p className={styles.colophon}>
            <EventSeal id={engagement.id} className={styles.seal} />
            <span>The seal reads <em>“{seal.meaning}”</em></span>
          </p>
        )}
      </div>
    </div>
  )
}

function MemoirPhoto({
  engagement,
  isWide,
  onClick,
}: {
  engagement: ArchiveEngagement
  isWide: boolean
  /** For the mouse; the button beside the photograph does the same. */
  onClick?: () => void
}) {
  // The photo is a larger file than the card's thumbnail. Until it has decoded,
  // the thumbnail stands in beneath it and the sharp photo fades up over it.
  const [photoReady, setPhotoReady] = useState(false)
  const [thumbSrc] = useState(() => thumbnailOf(engagement))

  return (
    <div className={styles.photo} data-wash="slim" onClick={onClick}>
      {thumbSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbSrc} alt="" aria-hidden="true" className={styles.thumb} />
      )}
      <Image
        ref={(image) => {
          if (image?.complete && image.naturalWidth > 0) setPhotoReady(true)
        }}
        src={engagement.images[0]}
        alt={engagement.imageAlt ?? engagement.event}
        fill
        sizes={isWide ? WIDE_SIZES : MEMOIR_MODAL_SIZES}
        loading="eager"
        decoding="sync"
        data-ready={photoReady ? '' : undefined}
        className={styles.sharp}
        onLoad={() => setPhotoReady(true)}
      />
    </div>
  )
}
