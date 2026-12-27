'use client'

import {
  type Ref,
  type RefObject,
  type TouchEvent,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'
import {
  describeEngagement,
  engagementRole,
  formatEngagementDate,
  mainKind,
  MEMOIR_MODAL_SIZES,
  preloadMemoirImage,
  wideArchiveImages,
} from './archiveShared'
import { useDialogMotion } from './useDialogMotion'
import styles from './page.module.css'

export type ArchiveMemoirModalHandle = {
  open: (item: ArchiveEngagement, trigger: HTMLElement | null) => void
}

type OpenMemoir = { engagement: ArchiveEngagement; previous?: ArchiveEngagement }

const SWIPE_PX = 45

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
  const panelRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const index = items.indexOf(engagement)
  const newer = items[index - 1]
  const earlier = items[index + 1]

  // Its neighbours are the likeliest next request.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    if (newer) preloadMemoirImage(newer.images[0])
    if (earlier) preloadMemoirImage(earlier.images[0])
  }, [newer, earlier])

  const step = (to: ArchiveEngagement | undefined) => {
    if (to && !isClosing) show(to)
  }

  const endSwipe = (event: TouchEvent) => {
    const from = touchStart.current
    touchStart.current = null
    if (!from) return
    const dx = event.changedTouches[0].clientX - from.x
    const dy = event.changedTouches[0].clientY - from.y
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? earlier : newer)
  }

  const resources = [
    ...(engagement.storyHref
      ? [{ label: 'Read the photo essay', href: engagement.storyHref }]
      : []),
    {
      label: engagement.linkLabel ?? 'Read the full event',
      href: engagement.link,
    },
    ...(engagement.externalResources ?? []),
    ...(engagement.videoLink
      ? [{ label: 'Watch performance video', href: engagement.videoLink }]
      : []),
  ]

  return (
    <div
      ref={dialogRef}
      className={`${styles.memoirModal} ${isClosing ? styles.memoirModalClosing : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memoir-modal-title"
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') step(newer)
        if (event.key === 'ArrowRight') step(earlier)
      }}
    >
      <button
        type="button"
        className={styles.memoirModalBackdrop}
        onClick={close}
        tabIndex={-1}
        aria-label="Close memory"
      />
      <div
        ref={panelRef}
        className={styles.memoirModalPanel}
        role="region"
        aria-label="Activity details"
        tabIndex={0}
      >
        <button
          type="button"
          className={styles.memoirModalClose}
          ref={closeButtonRef}
          onClick={close}
          aria-label="Close memory"
        >
          <X size={19} />
        </button>
        <div
          className={styles.memoirModalImageFrame}
          onTouchStart={(event) => {
            const touch = event.touches.length === 1 ? event.touches[0] : null
            touchStart.current = touch && { x: touch.clientX, y: touch.clientY }
          }}
          onTouchEnd={endSwipe}
        >
          {/* The photo being left stays underneath, so the next one fades over it. */}
          {previous && <MemoirPhoto key={previous.id} engagement={previous} isLeaving />}
          <MemoirPhoto key={engagement.id} engagement={engagement} />
        </div>
        <div
          key={engagement.id}
          className={styles.memoirModalCopy}
          data-stepped={previous ? '' : undefined}
          data-kind={mainKind(engagement)}
        >
          <span>
            {formatEngagementDate(engagement.date)} · {engagementRole(engagement)}
          </span>
          <h3 id="memoir-modal-title">{engagement.event}</h3>
          {engagement.modalCopy && (
            <p className={styles.memoirModalSubtitle}>{engagement.modalCopy.subtitle}</p>
          )}
          <p>{engagement.modalCopy?.description ?? describeEngagement(engagement.tags)}</p>
          {engagement.highlight && <p className={styles.memoirModalHighlight}>{engagement.highlight}</p>}
          <small>{engagement.venue}</small>
          <div className={styles.memoirModalActions}>
            {resources.map((resource) => {
              const isInternal = resource.href.startsWith('/')
              return (
                <a
                  key={resource.href}
                  href={resource.href}
                  target={isInternal ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={`${resource.label} for ${engagement.event}${isInternal ? '' : ' (opens in a new tab)'}`}
                >
                  {resource.label} {isInternal ? <ArrowRight size={15} /> : <ArrowUpRight size={15} />}
                </a>
              )
            })}
          </div>
        </div>
        <div className={styles.memoirModalSteps}>
          {/* aria-disabled rather than disabled, so reaching an end doesn't drop the focus. */}
          <button type="button" onClick={() => step(newer)} aria-disabled={!newer}>
            <ArrowLeft size={15} aria-hidden="true" /> Newer
          </button>
          <span aria-live="polite" aria-label={`${engagement.event}, ${index + 1} of ${items.length}`}>
            {String(index + 1).padStart(2, '0')} / {items.length}
          </span>
          <button type="button" onClick={() => step(earlier)} aria-disabled={!earlier}>
            Earlier <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

function MemoirPhoto({ engagement, isLeaving = false }: { engagement: ArchiveEngagement; isLeaving?: boolean }) {
  // The photo is a larger file than the card's thumbnail. Until it has decoded,
  // the thumbnail stands in beneath it and the sharp photo fades up over it, so
  // the panel is never an empty dark slab.
  const [photoReady, setPhotoReady] = useState(false)
  const [thumbSrc] = useState(() => thumbnailOf(engagement))
  const isWide = wideArchiveImages.has(engagement.images[0])

  return (
    <div
      className={`${styles.memoirModalImage} ${isWide ? styles.memoirModalImageWide : ''}`}
      aria-hidden={isLeaving || undefined}
    >
      {isWide && thumbSrc && (
        // The backdrop is blurred to a wash, so the small thumbnail is all it needs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbSrc} alt="" aria-hidden="true" className={styles.memoirModalImageBackdrop} />
      )}
      {thumbSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbSrc} alt="" aria-hidden="true" className={styles.memoirModalImageThumb} />
      )}
      <Image
        ref={(image) => {
          if (image?.complete && image.naturalWidth > 0) setPhotoReady(true)
        }}
        src={engagement.images[0]}
        alt={engagement.imageAlt ?? engagement.event}
        fill
        sizes={MEMOIR_MODAL_SIZES}
        loading="eager"
        decoding="sync"
        data-ready={photoReady ? '' : undefined}
        className={styles.memoirModalPhoto}
        onLoad={() => setPhotoReady(true)}
      />
    </div>
  )
}
