'use client'

import { type MouseEvent, type Ref, useEffect, useImperativeHandle, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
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

// Like the archive dialog, this owns its own state so opening it doesn't
// re-render the page, and it leaves the same way it arrives. Nothing is requested
// from YouTube's player until someone asks to watch.
export function VideoModal({ ref }: { ref: Ref<VideoModalHandle> }) {
  const { item, isClosing, open, close, dialogRef, closeButtonRef, onCloseStartRef } =
    useDialogMotion<PlayableVideo>()
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)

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

  useImperativeHandle(ref, () => ({ open }), [open])

  if (!item) return null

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
      <div className={styles.pressVideoPanel}>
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
        {item.youtubeId ? (
          <iframe
            ref={frameRef}
            className={styles.videoFrame}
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
    </div>
  )
}
