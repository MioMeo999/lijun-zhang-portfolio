'use client'

import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Play } from 'lucide-react'
import { performanceVideos, type PerformanceVideo } from '@/data/portfolioMedia'
import { keepSeparators } from './archiveShared'
import { youtubeUrl } from './VideoModal'
import styles from './VideoProgramme.module.css'

export type PlayVideo = (video: PerformanceVideo, event: MouseEvent<HTMLAnchorElement>) => void

const cover = (video: PerformanceVideo) =>
  video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`

const linkTo = (video: PerformanceVideo, onPlay: PlayVideo) => ({
  href: youtubeUrl(video.youtubeId),
  target: '_blank',
  rel: 'noopener noreferrer',
  onClick: video.youtubeOnly ? undefined : (event: MouseEvent<HTMLAnchorElement>) => onPlay(video, event),
})

/** A resting pointer, not one passing through on its way down the page. */
const DWELL_MS = 90

/**
 * The films as a concert programme beside a stage. Pointing at a title, or
 * tabbing to it, brings its film on stage; choosing it plays the film.
 */
export function VideoProgramme({ onPlay }: { onPlay: PlayVideo }) {
  // The film on stage, the one it replaced, and every one shown so far: a still
  // is only asked for once somebody shows an interest in it.
  const [stage, setStage] = useState({ now: 0, before: 0, seen: [0] })
  const stillsRef = useRef<HTMLSpanElement>(null)
  const dwell = useRef(0)

  const bringOn = useCallback((index: number) => {
    window.clearTimeout(dwell.current)
    setStage((last) => (last.now === index
      ? last
      : { now: index, before: last.now, seen: last.seen.includes(index) ? last.seen : [...last.seen, index] }))
  }, [])

  useEffect(() => () => window.clearTimeout(dwell.current), [])

  // The new still fades in over the old one, once it is there to be seen.
  useEffect(() => {
    if (stage.now === stage.before) return
    const still = stillsRef.current?.querySelector<HTMLImageElement>('[data-now]')
    if (!still) return
    let current = true
    still.style.opacity = '0'
    void still.decode().catch(() => {}).then(() => {
      if (!current) return
      still.style.opacity = ''
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      still.animate({ opacity: [0, 1] }, { duration: 520, easing: 'cubic-bezier(.3, 0, .2, 1)' })
    })
    return () => {
      current = false
      still.style.opacity = ''
    }
  }, [stage])

  const showing = performanceVideos[stage.now]

  return (
    <div className={styles.concert}>
      {/* The programme says all of this again, so the stage is for the eye and the mouse. */}
      <a
        {...linkTo(showing, onPlay)}
        className={styles.stage}
        data-reveal="visual"
        tabIndex={-1}
        aria-hidden="true"
      >
        <span className={styles.frame}>
          <span ref={stillsRef} className={styles.stills}>
            {stage.seen.map((index) => (
              <Image
                key={performanceVideos[index].id}
                src={cover(performanceVideos[index])}
                alt=""
                fill
                sizes="(max-width: 1050px) 92vw, 58vw"
                loading={index === 0 ? 'lazy' : 'eager'}
                data-now={index === stage.now ? '' : undefined}
                data-before={index === stage.before ? '' : undefined}
              />
            ))}
          </span>
          <span className={styles.play}><Play size={20} fill="currentColor" /></span>
        </span>
        <span className={styles.showing} key={showing.id}>
          <strong>{keepSeparators(showing.title)}</strong>
          {showing.note && <span>{showing.note}</span>}
        </span>
      </a>

      <ol className={styles.programme} data-reveal="copy">
        {performanceVideos.map((video, index) => (
          <li key={video.id}>
            <a
              {...linkTo(video, onPlay)}
              className={styles.piece}
              data-on={index === stage.now ? '' : undefined}
              aria-label={`Watch ${video.title}${video.youtubeOnly ? ' on YouTube (opens in a new tab)' : ''}`}
              aria-haspopup={video.youtubeOnly ? undefined : 'dialog'}
              onFocus={() => bringOn(index)}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return
                window.clearTimeout(dwell.current)
                dwell.current = window.setTimeout(() => bringOn(index), DWELL_MS)
              }}
              onPointerLeave={() => window.clearTimeout(dwell.current)}
            >
              <span className={styles.numeral}>{index + 1}</span>
              <span className={styles.thumb}>
                <Image src={cover(video)} alt="" fill sizes="112px" />
              </span>
              <span className={styles.words}>
                <strong>{keepSeparators(video.title)}</strong>
                {video.note && <span>{video.note}</span>}
              </span>
              <span className={styles.kind}>
                {video.youtubeOnly
                  ? <>YouTube <ArrowUpRight size={12} /></>
                  : video.category === 'Shorts' ? 'Short' : video.category}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}
