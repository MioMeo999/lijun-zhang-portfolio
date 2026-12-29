'use client'

import { type MouseEvent, type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useDialogMotion } from './useDialogMotion'
import styles from './page.module.css'

export type PlayableVideo = {
  title: string
  /** A YouTube video, or a file of our own with its poster. */
  youtubeId?: string
  src?: string
  poster?: string
}

export type VideoModalHandle = {
  open: (video: PlayableVideo, trigger: HTMLElement | null) => void
}

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`

/** Video links stay real links: only a plain click plays the video on the page. */
export const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** The picture a film was chosen from: its own thumbnail or, failing that, the stage's. */
const pictureOf = (trigger: HTMLElement | null) =>
  [trigger, trigger?.closest('[data-films]')]
    .flatMap((place) => Array.from(place?.querySelectorAll<HTMLElement>('[data-still]') ?? []))
    .find((picture) => {
      const { width, top, bottom } = picture.getBoundingClientRect()
      return width > 0 && bottom > 0 && top < window.innerHeight
    })

// Like the archive dialog, this owns its own state so opening it doesn't
// re-render the page, and it leaves the same way it arrives. Nothing is requested
// from YouTube's player until someone asks to watch. The player grows out of the
// picture that was chosen and goes back into it, and that picture stays in the
// frame until the film is ready to cover it.
export function VideoModal({
  ref,
  playlist,
  onShow,
}: {
  ref: Ref<VideoModalHandle>
  /** The films a reader can go on to from one another, in order. */
  playlist: PlayableVideo[]
  /** Told when the reader goes on to another film, so the page behind can follow. */
  onShow: (index: number) => void
}) {
  const { item, isClosing, open, swap, close, dialogRef, closeButtonRef, onCloseStartRef } =
    useDialogMotion<PlayableVideo>()
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const openedRef = useRef<PlayableVideo | null>(null)
  const [ready, setReady] = useState<PlayableVideo>()

  // Sound shouldn't linger through the exit.
  useEffect(() => {
    onCloseStartRef.current = () => {
      videoRef.current?.pause()
      frameRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
        'https://www.youtube-nocookie.com',
      )
    }
    return () => {
      onCloseStartRef.current = undefined
    }
  }, [onCloseStartRef])

  useImperativeHandle(ref, () => ({
    open: (video, trigger) => {
      triggerRef.current = trigger
      openedRef.current = video
      setReady(undefined)
      open(video, trigger)
    },
  }), [open])

  useLayoutEffect(() => {
    const panel = panelRef.current
    const media = mediaRef.current
    const picture = pictureOf(triggerRef.current)
    if (!item || !panel || !media || !picture) return
    // Going on to another film changes the picture, not the player's place.
    if (!isClosing && openedRef.current !== item) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Where the player lies in the picture's place, measured without its own transform.
    const from = picture.getBoundingClientRect()
    const x = from.left - panel.offsetLeft - media.offsetLeft
    const y = from.top - panel.offsetTop - media.offsetTop
    const inPicture = {
      transform: `translate(${x}px, ${y}px) scale(${from.width / media.offsetWidth})`,
      transformOrigin: `${media.offsetLeft}px ${media.offsetTop}px`,
    }
    const inPlace = { transform: 'none', transformOrigin: inPicture.transformOrigin }
    const travel = panel.animate(
      isClosing ? [inPlace, inPicture] : [inPicture, inPlace],
      isClosing
        ? { duration: 300, easing: 'cubic-bezier(.4, 0, .4, 1)', fill: 'forwards' }
        : { duration: 560, easing: 'cubic-bezier(.32, .02, .1, 1)' },
    )
    return () => travel.cancel()
  }, [item, isClosing])

  if (!item) return null

  const place = playlist.indexOf(item)
  const next = place < 0 ? undefined : playlist[place + 1]
  const goOn = () => {
    if (!next || isClosing) return
    swap(next)
    onShow(place + 1)
  }

  return (
    <div
      ref={dialogRef}
      className={`${styles.pressVideoModal} ${isClosing ? styles.pressVideoModalClosing : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-title"
    >
      <button
        type="button"
        className={styles.pressVideoBackdrop}
        onClick={close}
        tabIndex={-1}
        aria-label="Close video"
      />
      <div ref={panelRef} className={styles.pressVideoPanel} data-listed={place < 0 ? undefined : ''}>
        {/* The film lights the room it is shown in, as it does on the page. */}
        {item.poster && (
          <Image key={item.poster} className={styles.playerGlow} src={item.poster} alt="" fill sizes="64px" loading="eager" />
        )}
        <div className={styles.pressVideoHead}>
          <span id="video-title">{item.title}</span>
          {item.youtubeId && (
            <a
              className={styles.videoSource}
              href={youtubeUrl(item.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${item.title} on YouTube (opens in a new tab)`}
            >
              YouTube <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <button ref={closeButtonRef} type="button" onClick={close} aria-label="Close video">
            <X size={20} />
          </button>
        </div>
        <div ref={mediaRef} className={styles.videoFrame}>
        {item.youtubeId && item.poster && (
          <Image src={item.poster} alt="" fill sizes="(max-width: 1050px) 92vw, 58vw" loading="eager" />
        )}
        {item.youtubeId ? (
          <iframe
            key={item.youtubeId}
            ref={frameRef}
            data-ready={ready === item ? '' : undefined}
            onLoad={() => setReady(item)}
            src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`}
            title={item.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <video ref={videoRef} autoPlay controls playsInline poster={item.poster}>
            <source src={item.src} />
          </video>
        )}
        </div>
        {place >= 0 && (
          <div className={styles.playerFoot}>
            <span aria-live="polite">{place + 1} / {playlist.length}</span>
            {/* aria-disabled rather than disabled, so reaching the last film doesn't drop the focus. */}
            <button type="button" onClick={goOn} aria-disabled={!next}>
              {next
                ? <><small>Next</small> <span>{next.title}</span> <ArrowRight size={16} aria-hidden="true" /></>
                : <small>The last film</small>}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
