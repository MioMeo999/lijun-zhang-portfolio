'use client'

import { type MouseEvent, type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Play } from 'lucide-react'
import { performanceVideos, type PerformanceVideo } from '@/data/portfolioMedia'
import { keepSeparators } from './archiveShared'
import { youtubeUrl } from './VideoModal'
import styles from './VideoProgramme.module.css'

export type VideoProgrammeHandle = { bringOn: (index: number) => void }

export type PlayVideo = (video: PerformanceVideo, event: MouseEvent<HTMLAnchorElement>) => void

/** A film's still. The player shows it too, until the film is ready. */
export const cover = (video: PerformanceVideo) =>
  video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`

const linkTo = (video: PerformanceVideo, onPlay: PlayVideo) => ({
  href: youtubeUrl(video.youtubeId),
  target: '_blank',
  rel: 'noopener noreferrer',
  onClick: video.youtubeOnly ? undefined : (event: MouseEvent<HTMLAnchorElement>) => onPlay(video, event),
})

/** A resting pointer, not one passing through on its way down the page. */
const DWELL_MS = 90

const CHANGE: KeyframeAnimationOptions = { duration: 680, easing: 'cubic-bezier(.5, .02, .12, 1)' }

/**
 * The films as a concert programme beside a stage. Pointing at a title, or
 * tabbing to it, brings its film on stage; choosing it plays the film. The stage
 * changes in the direction the reader is moving: a film further down the programme
 * rises over the last one behind a gold thread, and one further up comes down over it.
 */
export function VideoProgramme({ ref, onPlay }: { ref: Ref<VideoProgrammeHandle>; onPlay: PlayVideo }) {
  // The film on stage, the one it replaced, and every one shown so far: a still
  // is only asked for once somebody shows an interest in it.
  const [stage, setStage] = useState({ now: 0, before: 0, seen: [0] })
  const stillsRef = useRef<HTMLSpanElement>(null)
  const threadRef = useRef<HTMLSpanElement>(null)
  const dwell = useRef(0)

  const bringOn = useCallback((index: number) => {
    window.clearTimeout(dwell.current)
    // The first programme title captions the fixed cover on phones.
    if (index !== 0 && window.matchMedia('(max-width: 800px)').matches) return
    setStage((last) => (last.now === index
      ? last
      : { now: index, before: last.now, seen: last.seen.includes(index) ? last.seen : [...last.seen, index] }))
  }, [])

  useImperativeHandle(ref, () => ({ bringOn }), [bringOn])
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 800px)')
    const reset = () => { if (phone.matches) bringOn(0) }
    phone.addEventListener('change', reset)
    return () => phone.removeEventListener('change', reset)
  }, [bringOn])
  useEffect(() => () => window.clearTimeout(dwell.current), [])

  // The new still is drawn over the old one, once it is there to be seen.
  useEffect(() => {
    if (stage.now === stage.before) return
    const stills = stillsRef.current
    const still = stills?.querySelector<HTMLImageElement>('[data-now]')
    if (!stills || !still) return
    // Hurried on before the last change had finished, the stage only fades.
    const hurried = stills.getAnimations({ subtree: true }).length > 0
    let current = true
    still.style.opacity = '0'
    void still.decode().catch(() => {}).then(() => {
      if (!current) return
      still.style.opacity = ''
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (hurried) {
        still.animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease' })
        return
      }
      const down = stage.now > stage.before
      still.animate({ clipPath: [down ? 'inset(100% 0 0)' : 'inset(0 0 100%)', 'inset(0)'] }, CHANGE)
      stills.querySelector('[data-before]')?.animate({ translate: ['0 0', down ? '0 -7%' : '0 7%'] }, CHANGE)
      threadRef.current?.animate(
        { translate: [down ? '0 100%' : '0 -100%', '0 0'], opacity: [1, 1, 0] },
        CHANGE,
      )
    })
    return () => {
      current = false
      still.style.opacity = ''
    }
  }, [stage])

  const showing = performanceVideos[stage.now]

  return (
    <div className={styles.concert} data-films>
      {/* The programme says all of this again, so the stage is for the eye and the mouse. */}
      <a
        {...linkTo(showing, onPlay)}
        className={styles.stage}
        data-reveal="visual"
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* Light from the film, falling on the paper round the stage. */}
        <span className={styles.glow}>
          {stage.seen.map((index) => (
            <Image
              key={performanceVideos[index].id}
              src={cover(performanceVideos[index])}
              alt=""
              fill
              sizes="64px"
              data-now={index === stage.now ? '' : undefined}
            />
          ))}
        </span>
        <span className={styles.frame} data-still>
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
            <span ref={threadRef} className={styles.thread} data-rising={stage.now > stage.before ? '' : undefined} />
          </span>
          <span className={styles.play}><Play size={20} fill="currentColor" /></span>
        </span>
        <span className={styles.showing} key={showing.id} data-rising={stage.now >= stage.before ? '' : undefined}>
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
              tabIndex={0}
              data-on={index === stage.now ? '' : undefined}
              aria-description={video.youtubeOnly ? 'Opens YouTube in a new tab' : undefined}
              aria-haspopup={video.youtubeOnly ? undefined : 'dialog'}
              onFocus={() => bringOn(index)}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse' || window.matchMedia('(max-width: 800px)').matches) return
                window.clearTimeout(dwell.current)
                dwell.current = window.setTimeout(() => bringOn(index), DWELL_MS)
              }}
              onPointerLeave={() => window.clearTimeout(dwell.current)}
            >
              <span className={styles.numeral}>
                <span>{index + 1}</span>
                <Play size={12} fill="currentColor" aria-hidden="true" />
              </span>
              <span className={styles.thumb} data-still>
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
