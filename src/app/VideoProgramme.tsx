'use client'

import { type MouseEvent, type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Play } from 'lucide-react'
import { performanceVideos, type PerformanceVideo } from '@/data/portfolioMedia'
import { keepSeparators } from './archiveShared'
import { FilmLight } from './FilmLight'
import { drawOver } from './filmMotion'
import reelStyles from './Reel.module.css'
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

/** Changes closer together than this are hurried. */
const HURRIED_MS = 700

/**
 * The films as a concert programme beside a stage. Pointing at a title, or
 * tabbing to it, brings its film on stage; choosing it plays the film. The stage
 * changes in the direction the reader is moving: a film further down the programme
 * rises over the last one behind an edge of lamplight, and one further up comes down
 * over it. Its colours light the paper round the stage and lie on the water below it.
 */
export function VideoProgramme({ ref, onPlay }: { ref: Ref<VideoProgrammeHandle>; onPlay: PlayVideo }) {
  // Every film shown so far, the one on stage first: a still is only asked for once
  // somebody shows an interest in it.
  const [stage, setStage] = useState({ recent: [0], rising: true })
  const [now] = stage.recent
  const seen = [...stage.recent].sort((a, b) => a - b)
  const stillsRef = useRef<HTMLSpanElement>(null)
  const lightRef = useRef<HTMLSpanElement>(null)
  const changedAt = useRef(0)
  const dwell = useRef(0)
  const pointedAt = useRef(-1)

  const bringOn = useCallback((index: number) => {
    window.clearTimeout(dwell.current)
    // The first programme title captions the fixed cover on phones.
    if (index !== 0 && window.matchMedia('(max-width: 800px)').matches) return
    setStage((last) => (last.recent[0] === index
      ? last
      : { recent: [index, ...last.recent.filter((film) => film !== index)], rising: index > last.recent[0] }))
  }, [])

  useImperativeHandle(ref, () => ({ bringOn }), [bringOn])
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 800px)')
    const reset = () => { if (phone.matches) bringOn(0) }
    phone.addEventListener('change', reset)
    return () => phone.removeEventListener('change', reset)
  }, [bringOn])
  useEffect(() => () => window.clearTimeout(dwell.current), [])

  // The new still is drawn over the old one, once it is there to be seen. Hurried on,
  // the changes overlap, each on top of the last.
  const { rising } = stage
  useEffect(() => {
    const stills = stillsRef.current
    const still = (film: number | undefined) => stills?.querySelector<HTMLElement>(`[data-reel="${film}"]`) ?? null
    const arriving = still(now)
    if (stage.recent.length < 2 || !arriving) return
    const quick = performance.now() - changedAt.current < HURRIED_MS
    changedAt.current = performance.now()
    const turn = String(changedAt.current)
    arriving.dataset.turn = turn
    arriving.style.opacity = '0'
    void arriving.querySelector('img')?.decode().catch(() => {}).then(() => {
      if (arriving.dataset.turn !== turn) return
      arriving.style.opacity = ''
      return drawOver({ arriving, leaving: still(stage.recent[1]), light: lightRef.current, rising, quick })
    }).catch(() => {})
  }, [stage, now, rising])

  const showing = performanceVideos[now]

  return (
    <div className={styles.concert} data-films>
      {/* The programme says all of this again, so the stage is for the eye and the mouse. */}
      <a
        {...linkTo(showing, onPlay)}
        className={styles.stage}
        data-stage
        data-reveal="visual"
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* Light from the film, falling on the paper round the stage. */}
        <span className={styles.glow}>
          {seen.map((index) => (
            <FilmLight key={performanceVideos[index].id} film={performanceVideos[index].youtubeId} on={index === now} />
          ))}
        </span>
        <span className={styles.frame}>
          <span ref={stillsRef} className={styles.stills} data-still>
            {seen.map((index) => {
              const depth = stage.recent.indexOf(index)
              return (
                <span
                  key={performanceVideos[index].id}
                  className={reelStyles.reel}
                  style={{ zIndex: seen.length - depth, visibility: depth > 3 ? 'hidden' : undefined }}
                  data-reel={index}
                >
                  <span className={reelStyles.film}>
                    <Image
                      src={cover(performanceVideos[index])}
                      alt=""
                      fill
                      sizes="(max-width: 1050px) 92vw, 58vw"
                      loading={index === 0 ? 'lazy' : 'eager'}
                      data-now={index === now ? '' : undefined}
                    />
                  </span>
                </span>
              )
            })}
            <span ref={lightRef} className={reelStyles.light} />
            <span className={styles.dusk} />
          </span>
          <span className={styles.play}><Play size={20} fill="currentColor" /></span>
        </span>
        {/* The stage stands at the edge of still water. */}
        <span className={styles.water}>
          {seen.map((index) => (
            <span
              key={performanceVideos[index].id}
              style={{ backgroundImage: `url("/images/videos/water/${performanceVideos[index].youtubeId}.webp")` }}
              data-now={index === now ? '' : undefined}
            />
          ))}
          <i className={styles.glints} />
        </span>
        <span className={styles.showing} key={showing.id} data-rising={rising ? '' : undefined}>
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
              data-film={video.youtubeId}
              tabIndex={0}
              data-on={index === now ? '' : undefined}
              aria-description={video.youtubeOnly ? 'Opens YouTube in a new tab' : undefined}
              aria-haspopup={video.youtubeOnly ? undefined : 'dialog'}
              onFocus={() => bringOn(index)}
              // Moving, not merely being there: a title that scrolls under a resting pointer, or
              // is uncovered when the player closes, doesn't change the stage.
              onPointerMove={(event) => {
                if (event.pointerType !== 'mouse' || pointedAt.current === index) return
                pointedAt.current = index
                window.clearTimeout(dwell.current)
                dwell.current = window.setTimeout(() => bringOn(index), DWELL_MS)
              }}
              onPointerLeave={() => {
                pointedAt.current = -1
                window.clearTimeout(dwell.current)
              }}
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
