'use client'

import { Fragment, type MouseEvent, type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { FilmLight } from './FilmLight'
import { drawOver, laidOver } from './filmMotion'
import { useDialogMotion } from './useDialogMotion'
import reelStyles from './Reel.module.css'
import styles from './VideoModal.module.css'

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

/** The film's own line in the programme. */
const rowOf = (film: PlayableVideo) => film.youtubeId
  ? document.querySelector<HTMLElement>(`[data-films] [data-film="${film.youtubeId}"]`)
  : null

/** The picture a film comes out of and goes back into: its thumbnail or, where it has none, the stage. */
const pictureOf = (film: PlayableVideo, trigger: HTMLElement | null) => {
  const row = rowOf(film)
  const places = [trigger, row, row?.closest('[data-films]')?.querySelector('[data-stage]')]
  for (const place of places) {
    const picture = place?.matches('[data-still]') ? place : place?.querySelector('[data-still]')
    if (!(picture instanceof HTMLElement)) continue
    const { width, top, bottom } = picture.getBoundingClientRect()
    if (width === 0) continue
    // The nearest picture that is laid out at all; if it is off the screen, there is none.
    return bottom > 0 && top < window.innerHeight ? picture : null
  }
  return null
}

const command = (frame: HTMLIFrameElement | null | undefined, func: string) =>
  frame?.contentWindow?.postMessage(
    JSON.stringify({ event: 'command', func, args: '' }),
    'https://www.youtube-nocookie.com',
  )

const OPEN: KeyframeAnimationOptions = { duration: 720, easing: 'cubic-bezier(.36, .02, .08, 1)' }
const CLOSE: KeyframeAnimationOptions = { duration: 520, easing: 'cubic-bezier(.44, .02, .12, 1)', fill: 'forwards' }

type Showing = { id: number; film: PlayableVideo; rising: boolean }

/*
 * The film itself leaves the page: its picture lifts out of the stage while the lights
 * go down, and only once it has arrived do the words round it appear. Closing is the
 * same thing backwards, into the place of whichever film was watched last. One picture
 * is ever in one place, so the page keeps its frame empty meanwhile.
 *
 * Like the archive dialog, this owns its own state so opening it doesn't re-render the
 * page. Nothing is requested from YouTube until someone asks to watch.
 */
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
  const panelRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const awayRef = useRef<HTMLElement | null>(null)
  const countRef = useRef(0)
  // The film being shown is the last; any before it are still on their way out.
  const [reels, setReels] = useState<Showing[]>([])
  // YouTube's frame is heavy, so it is only asked for when nothing is moving.
  const [settled, setSettled] = useState(0)
  const [ready, setReady] = useState(0)
  const shown = reels.at(-1)

  // Sound shouldn't linger through the exit.
  useEffect(() => {
    onCloseStartRef.current = () => {
      videoRef.current?.pause()
      mediaRef.current?.querySelectorAll('iframe').forEach((frame) => command(frame, 'pauseVideo'))
    }
    return () => {
      onCloseStartRef.current = undefined
    }
  }, [onCloseStartRef])

  useImperativeHandle(ref, () => ({
    open: (film, trigger) => {
      triggerRef.current = trigger
      const id = ++countRef.current
      setReels([{ id, film, rising: true }])
      open(film, trigger)
    },
  }), [open])

  // The picture's journey there and back.
  const isOpen = item !== null
  const openedId = reels[0]?.id
  const filmRef = useRef<PlayableVideo | null>(null)
  useLayoutEffect(() => {
    filmRef.current = item
  }, [item])
  useLayoutEffect(() => {
    const panel = panelRef.current
    const media = mediaRef.current
    const film = filmRef.current
    if (!isOpen || !panel || !media || !film) return
    const id = countRef.current
    const arrived = () => { if (countRef.current === id) setSettled(id) }
    const picture = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? null
      : pictureOf(film, triggerRef.current)

    // Turned round half way, it goes back from where it is.
    const journey = media.getAnimations()
    const midway = journey.length ? getComputedStyle(media).transform : 'none'
    journey.forEach((animation) => animation.cancel())
    panel.toggleAttribute('data-carried', picture !== null)
    awayRef.current?.removeAttribute('data-away')
    awayRef.current = picture
    if (!picture) {
      if (isClosing) return
      const timer = window.setTimeout(arrived, 360)
      return () => window.clearTimeout(timer)
    }

    picture.setAttribute('data-away', isClosing ? 'returning' : '')
    const inPicture = laidOver(media, picture)
    const inPlace = { transform: midway, ...(inPicture.clipPath ? { clipPath: 'inset(0px 0px)' } : {}) }
    const travel = media.animate(
      isClosing ? [inPlace, inPicture] : [midway === 'none' ? inPicture : inPlace, { ...inPlace, transform: 'none' }],
      isClosing ? CLOSE : OPEN,
    )
    travel.onfinish = isClosing ? () => picture.removeAttribute('data-away') : arrived
  }, [isOpen, isClosing, dialogRef])

  // However it ends, no picture is left out of its frame.
  useEffect(() => {
    if (!isOpen) return
    return () => awayRef.current?.removeAttribute('data-away')
  }, [isOpen])

  // Going on to another film: it is drawn over the last once its picture is there.
  const shownId = shown?.id
  useLayoutEffect(() => {
    if (shownId === undefined || shownId === openedId) return
    const media = mediaRef.current
    const arriving = media?.querySelector<HTMLElement>(`[data-reel="${shownId}"]`)
    if (!media || !arriving) return
    const leaving = arriving.previousElementSibling
    arriving.style.visibility = 'hidden'
    let current = true
    void Promise.race([
      arriving.querySelector('img')?.decode().catch(() => {}),
      new Promise((resolve) => window.setTimeout(resolve, 900)),
    ]).then(() => {
      if (!current) return
      arriving.style.visibility = ''
      return drawOver({
        arriving,
        leaving: leaving instanceof HTMLElement && leaving.dataset.reel ? leaving : null,
        light: lightRef.current,
        rising: arriving.dataset.rising !== undefined,
      })
    }).then(() => {
      if (!current) return
      setReels((all) => all.slice(Math.max(0, all.findIndex((reel) => reel.id === shownId))))
      setSettled(shownId)
    }).catch(() => {})
    return () => {
      current = false
      arriving.style.visibility = ''
    }
    // openedId changes when the films behind are cleared away, which is not a new arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownId])

  if (!item) return null

  const place = playlist.indexOf(item)
  const [previous, next] = place < 0 ? [] : [playlist[place - 1], playlist[place + 1]]
  const goTo = (index: number) => {
    const film = playlist[index]
    if (!film || isClosing) return
    mediaRef.current?.querySelectorAll('iframe').forEach((frame) => command(frame, 'pauseVideo'))
    // Someone who came from the programme goes back to the film they watched last.
    const row = triggerRef.current?.closest('[data-films]') ? rowOf(film) : null
    if (row) triggerRef.current = row
    const id = ++countRef.current
    setReels((all) => [...all, { id, film, rising: index > place }])
    swap(film, row)
    onShow(index)
  }

  return (
    <div
      ref={dialogRef}
      className={styles.room}
      data-closing={isClosing ? '' : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-title"
    >
      <button
        type="button"
        className={styles.dark}
        onClick={close}
        tabIndex={-1}
        aria-label="Close video"
      />
      <div ref={panelRef} className={styles.player} data-listed={place < 0 ? undefined : ''}>
        {/* The film lights the room it is shown in, as it does on the page. */}
        <span className={styles.lamp} aria-hidden="true">
          {reels.map(({ id, film }) => <FilmLight key={id} film={film.youtubeId} on={id === shownId} />)}
        </span>
        <div className={styles.head}>
          <span id="video-title" key={item.title}>{item.title}</span>
          {item.youtubeId && (
            <a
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
        <div ref={mediaRef} className={styles.screen} data-film={item.youtubeId ? '' : undefined}>
          {item.youtubeId ? (
            <span className={styles.window}>
              {reels.map(({ id, film, rising }) => (
                <span key={id} className={reelStyles.reel} data-reel={id} data-rising={rising ? '' : undefined}>
                  <span className={reelStyles.film}>
                    {film.poster && (
                      <Image src={film.poster} alt="" fill sizes="(max-width: 1050px) 92vw, 58vw" loading="eager" />
                    )}
                    {(settled === id || ready === id) && (
                      <iframe
                        data-ready={ready === id && !isClosing ? '' : undefined}
                        onLoad={() => setReady(id)}
                        src={`https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`}
                        title={film.title}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    )}
                  </span>
                </span>
              ))}
              <span ref={lightRef} className={reelStyles.light} aria-hidden="true" />
            </span>
          ) : (
            <video ref={videoRef} autoPlay controls playsInline poster={item.poster}>
              <source src={item.src} />
            </video>
          )}
        </div>
        {place >= 0 && (
          <div className={styles.foot}>
            {/* aria-disabled rather than disabled, so reaching either end doesn't drop the focus. */}
            <button type="button" onClick={() => goTo(place - 1)} aria-disabled={!previous} aria-label={previous ? `Previous film: ${previous.title}` : 'This is the first film'}>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <span aria-live="polite">{place + 1} / {playlist.length}</span>
            <button type="button" onClick={() => goTo(place + 1)} aria-disabled={!next}>
              {next
                ? <Fragment key={next.title}><small>Next</small> <span>{next.title}</span> <ArrowRight size={16} aria-hidden="true" /></Fragment>
                : <small>The last film</small>}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
