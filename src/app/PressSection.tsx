'use client'

import { type CSSProperties, type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react'
import { furtherCoverage, type PressItem, pressItems } from '@/data/portfolioMedia'
import { SectionSeal } from './SectionSeal'
import { useGlidingMark } from './useGlidingMark'
import type { PlayableVideo } from './VideoModal'
import styles from './PressSection.module.css'
import page from './page.module.css'

type Story = {
  /** The programme or edition, and when, as far as it is known. */
  source: string
  headline: string
  description: ReactNode
  quote?: string
}

const stories: Record<PressItem['id'], Story> = {
  'china-daily': {
    source: 'Vision China, London · September 2026',
    headline: 'Opening Vision China in London',
    description: (
      <>
        China Daily’s live coverage of <em>Listen to Each Other, Open New Horizons</em> begins with
        our ensemble of guzheng, erhu and violin. We brought music into a wider conversation about
        cultural dialogue and connection.
      </>
    ),
  },
  '1': {
    source: 'Xinwen Lianbo, CCTV-1',
    headline: 'On China’s national evening news',
    description: (
      <>
        <em>Xinwen Lianbo</em>, the evening news on China Central Television, reported on
        Mid-Autumn celebrations around the world. My guzheng performance represents the festival in
        the United Kingdom.
      </>
    ),
  },
  '2': {
    source: 'Overseas Edition, page 8 · 21 August 2025',
    headline: 'A main speaker at “Hear China”',
    description:
      'A report on a University of Leeds lecture and concert about the music of the Yangtze and Yellow Rivers. It names me as one of the main speakers, introducing Miao, Yi and Dong customs from the Yunnan–Guizhou plateau.',
    quote: 'In the days before phones, we sang to each other across the mountains, so our voices naturally rang out high and bright.',
  },
  '3': {
    source: 'The World Today, CGTN Europe · October 2025',
    headline: 'Mid-Autumn in Manchester',
    description:
      'A report on Manchester’s Mid-Autumn Festival and the friendship between Chinese and British communities it celebrates. I appear playing the guzheng in Chinatown.',
  },
}

/**
 * Coverage bound as a leaf of a woodblock-printed book: a heavy and a fine rule
 * round the page, and down the middle the fold, with the two "fishtails" a binder
 * lined it up by. The outlets above are its index, and choosing one turns the page.
 */
export function PressSection({
  onPlay,
}: {
  onPlay: (video: PlayableVideo, trigger: HTMLElement) => void
}) {
  // Holds the chosen outlet itself, so changing it re-renders only this section.
  const [{ active, previous }, setTurn] = useState<{ active: number; previous?: number }>({ active: 0 })
  const tabsRef = useRef<HTMLDivElement>(null)
  useGlidingMark(tabsRef, '[role="tab"]', '[aria-selected="true"]', String(active))

  const following = (active + 1) % pressItems.length

  const turnTo = (index: number) => {
    if (index !== active) setTurn({ active: index, previous: active })
  }

  const handleKeys = (event: KeyboardEvent) => {
    const last = pressItems.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    turnTo(next)
    tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <section id="media" className={page.media} data-chapter>
      <div className={`${page.mediaHead} ${page.coverageHead}`}>
        <SectionSeal className={page.coverageMarker} sign="报道" label="Press" />
        <h2 data-reveal="heading">
          <span data-reveal-line>Music and cultural exchange</span>
          <span data-reveal-line>in print and on screen.</span>
        </h2>
      </div>

      <div data-reveal="visual">
        <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label="Media coverage" onKeyDown={handleKeys}>
          {pressItems.map((item, index) => (
            <button
              type="button"
              role="tab"
              key={item.id}
              id={`press-tab-${item.id}`}
              tabIndex={index === active ? 0 : -1}
              aria-selected={index === active}
              aria-controls={`press-${item.id}`}
              onClick={() => turnTo(index)}
            >
              <span className={styles.logo} style={{ '--logo': `${item.logoWidth ?? 150}px` } as CSSProperties}>
                <Image src={item.logoUrl} alt="" fill sizes="220px" />
              </span>
              <strong>{item.name}</strong>
            </button>
          ))}
        </div>

        <div
          className={styles.leaf}
          data-turning={previous === undefined ? undefined : active > previous ? 'on' : 'back'}
        >
          {pressItems.map((item, index) => (
            <div
              key={item.id}
              className={styles.page}
              role="tabpanel"
              id={`press-${item.id}`}
              aria-labelledby={`press-tab-${item.id}`}
              data-active={index === active ? '' : undefined}
              data-previous={index === previous ? '' : undefined}
            >
              <PressPicture item={item} caption={stories[item.id].source} onPlay={onPlay} />
              <PressStory item={item} story={stories[item.id]} />
            </div>
          ))}
          {previous !== undefined && <span key={`${previous}-${active}`} className={styles.edge} aria-hidden="true" />}
          <span className={styles.fold} aria-hidden="true">
            <i />
            <span>{pressItems[active].name}</span>
            <span>{active + 1} / {pressItems.length}</span>
            <i />
          </span>
          {/* Outside the pages, so turning one doesn't take the focus with it. */}
          <button
            type="button"
            className={styles.next}
            aria-label={`Turn to ${pressItems[following].name}`}
            onClick={() => turnTo(following)}
          >
            <small>Next</small> {pressItems[following].name} <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.further} data-reveal="copy">
        <h3>More reports on events I took part in</h3>
        <ul>
          {furtherCoverage.map(({ outlet, event, link }) => (
            <li key={link}>
              <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`${outlet}: ${event} (opens in a new tab)`}>
                <strong>{outlet} <ArrowUpRight size={14} aria-hidden="true" /></strong>
                <span>{event}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function PressPicture({
  item,
  caption,
  onPlay,
}: {
  item: PressItem
  caption: string
  onPlay: (video: PlayableVideo, trigger: HTMLElement) => void
}) {
  const picture = (
    <Image
      src={item.image.src}
      alt={item.image.alt}
      width={item.image.width}
      height={item.image.height}
      sizes="(max-width: 800px) 88vw, 42vw"
    />
  )

  return (
    <figure className={styles.picture} data-portrait={item.image.height > item.image.width ? '' : undefined}>
      {item.videoUrl ? (
        <button
          type="button"
          onClick={(event) => onPlay(
            { title: `${item.name} · Coverage clip`, src: item.videoUrl, poster: item.image.src },
            event.currentTarget,
          )}
          aria-label={`Play the ${item.name} clip`}
          data-still
        >
          {picture}
          <span className={styles.play}><Play size={15} fill="currentColor" aria-hidden="true" /> Play the clip</span>
        </button>
      ) : (
        // The same link stands beside it in words.
        <a href={item.link} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          {picture}
        </a>
      )}
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function PressStory({ item, story }: { item: PressItem; story: Story }) {
  return (
    <div className={styles.story}>
      <h3>{story.headline}</h3>
      <p>{story.description}</p>
      {story.quote && (
        <blockquote>
          “{story.quote}”
          <cite>Quoted in the report, translated from Chinese</cite>
        </blockquote>
      )}
      {item.link ? (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.linkLabel}: ${item.name} (opens in a new tab)`}
        >
          {item.linkLabel} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      ) : (
        <p className={styles.note}>Broadcast only, so there is no article to link to.</p>
      )}
    </div>
  )
}
