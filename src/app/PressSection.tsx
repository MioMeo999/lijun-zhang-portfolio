'use client'

import { type CSSProperties, type ReactNode, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Play } from 'lucide-react'
import { pressItems } from '@/data/portfolioMedia'
import { useGlidingMark } from './useGlidingMark'
import { SectionSeal } from './SectionSeal'
import type { PlayableVideo } from './VideoModal'
import styles from './page.module.css'

const pressNotes: Record<string, { eyebrow: string; description: ReactNode; note: string }> = {
  'China Daily': {
    eyebrow: 'China Daily · Vision China · September 2026',
    description: (
      <>
        Live coverage of the London Vision China event{' '}
        <em>Listen to Each Other, Open New Horizons</em>, opening with an ensemble performance of
        guzheng, erhu and violin. I performed as part of the opening programme, bringing music into a
        wider conversation about cultural dialogue and connection.
      </>
    ),
    note: 'Vision China · September 2026',
  },
  CCTV: {
    eyebrow: 'China Central Television · Broadcast',
    description:
      'China’s national broadcaster featured Guzheng performance and UK–China cultural exchange work as part of its coverage of Chinese cultural activity overseas.',
    note: 'Broadcast segment',
  },
  "People's Daily": {
    eyebrow: 'People’s Daily Overseas Edition · 21 August 2025',
    description:
      'Print coverage of performances and community cultural work in the United Kingdom, including collaborations with schools and community organisations.',
    note: 'Overseas edition · August 2025',
  },
  CGTN: {
    eyebrow: 'CGTN Europe · October 2025',
    description:
      'A Mid-Autumn feature exploring Chinese cultural celebration, music, and friendship between communities in Manchester.',
    note: 'Mid-Autumn feature · October 2025',
  },
}

const pressLogoStyle = (width: number): CSSProperties & { '--press-logo-width': string } => ({
  '--press-logo-width': `${width}px`,
})

/** Holds the chosen outlet itself, so changing it re-renders only this section. */
export function PressSection({
  onPlay,
}: {
  onPlay: (video: PlayableVideo, trigger: HTMLElement) => void
}) {
  const [activePressId, setActivePressId] = useState(pressItems[0].id)
  const pressTabsRef = useRef<HTMLDivElement>(null)
  useGlidingMark(pressTabsRef, 'label', '[aria-selected="true"]', activePressId)

  return (
    <section id="media" className={styles.media} data-chapter>
      <div className={`${styles.mediaHead} ${styles.coverageHead}`}>
        <SectionSeal className={styles.coverageMarker} sign="闻" reading="wén" meaning="to hear; the news" label="Press" />
        <h2 data-reveal="heading">
          <span data-reveal-line>Music and cultural exchange</span>
          <span data-reveal-line>in print and on screen.</span>
        </h2>
      </div>

      <div className={styles.pressSwitcher} data-reveal="visual">
        {pressItems.map((item) => (
          <input
            className={styles.pressControl}
            type="radio"
            name="press-story"
            id={`press-control-${item.id}`}
            checked={activePressId === item.id}
            tabIndex={-1}
            aria-hidden="true"
            onChange={() => {
              setActivePressId(item.id)
            }}
            key={`control-${item.id}`}
          />
        ))}
        <div ref={pressTabsRef} className={styles.pressTabs} role="tablist" aria-label="Media coverage">
          {pressItems.map((item) => (
            <label
              htmlFor={`press-control-${item.id}`}
              id={`press-tab-${item.id}`}
              role="tab"
              tabIndex={activePressId === item.id ? 0 : -1}
              aria-selected={activePressId === item.id}
              aria-controls={`press-${item.id}`}
              className={activePressId === item.id ? styles.pressTabActive : undefined}
              style={pressLogoStyle(item.logoWidth ?? 150)}
              onKeyDown={(event) => {
                const currentIndex = pressItems.findIndex((pressItem) => pressItem.id === item.id)
                const isForward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
                const isBackward = event.key === 'ArrowLeft' || event.key === 'ArrowUp'

                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setActivePressId(item.id)
                  return
                }

                if (!isForward && !isBackward) return

                event.preventDefault()
                const nextIndex = isForward
                  ? (currentIndex + 1) % pressItems.length
                  : (currentIndex - 1 + pressItems.length) % pressItems.length
                const nextItem = pressItems[nextIndex]
                setActivePressId(nextItem.id)
                window.requestAnimationFrame(() => {
                  document.getElementById(`press-tab-${nextItem.id}`)?.focus()
                })
              }}
              key={item.id}
            >
              <span className={styles.pressLogo}>
                <Image
                  src={item.logoUrl}
                  alt={`${item.name} logo`}
                  fill
                  sizes="220px"
                />
              </span>
              <strong>{item.name}</strong>
              <small>{pressNotes[item.name].note}</small>
            </label>
          ))}
        </div>

        <div className={styles.pressPanels}>
          {pressItems.map((item) => (
            <section
              className={`${styles.pressFeature} ${activePressId === item.id ? styles.pressFeatureActive : ''}`}
              id={`press-${item.id}`}
              role="tabpanel"
              aria-labelledby={`press-tab-${item.id}`}
              aria-hidden={activePressId !== item.id}
              key={item.id}
            >
              <div
                className={[
                  styles.pressFeatureVisual,
                  item.videoUrl
                    ? styles.pressFeatureVideo
                    : item.featureImageUrl
                      ? styles.pressFeaturePhoto
                      : styles.pressFeatureEditorial,
                  item.id === '2' ? styles.pressFeaturePortrait : '',
                ].filter(Boolean).join(' ')}
              >
                {item.featureImageUrl || item.posterUrl || item.screenshotUrl ? (
                  item.videoUrl ? (
                    <button
                      type="button"
                      className={styles.pressVideoTrigger}
                      onClick={(event) => {
                        onPlay(
                          {
                            title: `${item.name} · Coverage clip`,
                            src: item.videoUrl,
                            poster: item.posterUrl || item.screenshotUrl,
                          },
                          event.currentTarget,
                        )
                      }}
                      aria-label={`Play ${item.name} coverage video`}
                    >
                      <Image
                        src={item.featureImageUrl || item.posterUrl || item.screenshotUrl || ''}
                        alt=""
                        aria-hidden="true"
                        fill
                        className={styles.pressVisualBackdrop}
                        sizes="(max-width: 800px) 100vw, 48vw"
                      />
                      <Image
                        src={item.featureImageUrl || item.posterUrl || item.screenshotUrl || ''}
                        alt={item.featureImageAlt ?? `${item.name} coverage preview`}
                        fill
                        className={styles.pressVisualSubject}
                        sizes="(max-width: 800px) 100vw, 48vw"
                      />
                      <span><Play size={18} fill="currentColor" /></span>
                    </button>
                  ) : item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.pressEditorialLink}
                      aria-label={`${item.linkLabel ?? `Read the ${item.name} news report`} (opens in a new tab)`}
                    >
                      <Image
                        src={item.featureImageUrl || item.posterUrl || item.screenshotUrl || ''}
                        alt=""
                        aria-hidden="true"
                        fill
                        className={styles.pressVisualBackdrop}
                        sizes="(max-width: 800px) 100vw, 48vw"
                      />
                      <Image
                        src={item.featureImageUrl || item.posterUrl || item.screenshotUrl || ''}
                        alt={item.featureImageAlt ?? `${item.name} coverage preview`}
                        fill
                        className={styles.pressVisualSubject}
                        sizes="(max-width: 800px) 100vw, 48vw"
                      />
                    </a>
                  ) : (
                    <Image
                      src={item.featureImageUrl || item.posterUrl || item.screenshotUrl || ''}
                      alt={item.featureImageAlt ?? `${item.name} coverage preview`}
                      fill
                      className={styles.pressVisualSubject}
                      sizes="(max-width: 800px) 100vw, 48vw"
                    />
                  )
                ) : null}
                <span className={styles.pressVisualLabel}>
                  {item.mediaLabel ?? (item.videoUrl ? 'Broadcast film' : 'Print edition')}
                </span>
              </div>
              <div className={styles.pressFeatureCopy}>
                <span>{pressNotes[item.name].eyebrow}</span>
                <h3>{item.name}</h3>
                <p>{pressNotes[item.name].description}</p>
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.linkLabel ?? `Read the ${item.name} coverage`} (opens in a new tab)`}
                  >
                    {item.linkLabel ?? 'Read the coverage'} <ArrowUpRight size={15} />
                  </a>
                ) : (
                  <span className={styles.pressUnavailable}>
                    Broadcast only — no online article
                  </span>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>

    </section>
  )
}
