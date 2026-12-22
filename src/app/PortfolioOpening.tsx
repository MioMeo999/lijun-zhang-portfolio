'use client'

import { type MouseEvent, useRef } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUpRight, Maximize2, Play } from 'lucide-react'
import { cultureUnboxed, cultureUnboxedImages } from '@/data/cultureUnboxed'
import { steppeReportUrl } from '@/data/portfolioEngagements'
import { PosterViewer, type PosterViewerHandle } from './PosterViewer'
import styles from './PortfolioOpening.module.css'

const researchReportUrl = 'https://www.healthybuildingsnetwork.org/blog/sonic-belonging.html'

const researchPoster = {
  src: '/images/research/sonic-belonging-poster.png',
  width: 862,
  height: 1825,
  title: 'Sonic Belonging · Workshop report',
  alt: 'Sonic Belonging workshop report poster: how three music and dance workshops in Leeds explored calm, connection and belonging in shared spaces.',
}

export function PortfolioOpening() {
  const posterViewerRef = useRef<PosterViewerHandle>(null)

  // Both poster links stay real links, so a modifier click still opens the image itself.
  const openPoster = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    posterViewerRef.current?.open(researchPoster, event.currentTarget)
  }

  return (
    <>
      <section id="home" className={styles.hero} aria-labelledby="name">
        <div className={styles.intro}>
          <p className={styles.location}>Leeds, United Kingdom</p>
          <h1 id="name">Lijun Zhang</h1>
          <p className={styles.roles}>
            <em>Cultural Practitioner</em>
            <span>Intercultural Facilitator</span> <span>Guzheng Artist</span>
          </p>
          <p className={styles.statement}>
            I plan and host intercultural events with artists and community groups.
            Whether I’m introducing a dancer or playing the guzheng, I invite people to listen,
            ask questions and join in.
          </p>
          <div className={styles.actions}>
            <a href="#practice">Selected work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className={styles.link} href="#videos">
              <Play size={11} fill="currentColor" aria-hidden="true" /> Hear the guzheng
            </a>
          </div>
        </div>
        <div className={styles.portrait} data-scroll-media data-scroll-strength="8">
          <div>
            <Image
              src="/images/about-portrait.jpg"
              alt="Lijun Zhang in red, playing the guzheng."
              fill
              sizes="(max-width: 760px) 89vw, (max-width: 1440px) 36vw, 520px"
              preload
            />
          </div>
        </div>
      </section>

      <section id="practice" aria-labelledby="selected-work" className={styles.work} data-chapter>
        <div className={styles.heading} id="story">
          <span className={styles.number} aria-hidden="true">01</span>
          <h2 id="selected-work">Selected work</h2>
          <a className={styles.link} href="#archive">
            Activity archive <ArrowDown size={15} aria-hidden="true" />
          </a>
        </div>
        <article className={styles.feature}>
          <figure data-reveal="visual">
            <a href={steppeReportUrl} className={styles.cover} aria-label="Read the report on Echoes of the Steppe">
              <Image
                src="/images/timeline/echoes-of-the-steppe-2026.jpg"
                alt="Lijun introducing a piece of music beside a projection of galloping horses."
                width={3072}
                height={4096}
                sizes="(max-width: 760px) 89vw, (max-width: 1440px) 35vw, 500px"
              />
              <span aria-hidden="true"><ArrowUpRight size={19} /></span>
            </a>
            <figcaption>Leeds Central Library · <time dateTime="2026-11-12">12 November 2026</time></figcaption>
          </figure>
          <div className={styles.copy} data-reveal="copy">
            <p className={styles.label}>Coordinator · Host · Guzheng Artist</p>
            <h3>Echoes of the Steppe</h3>
            <p>
              I coordinated and hosted an afternoon of Mongolian music, dance and storytelling
              with Leeds Libraries. The programme brought together eight artists and cultural
              practitioners for the Leeds City of Languages Festival.
            </p>
            <p>
              Tong Gulong helped shape the programme and taught visitors greetings in Mongolian.
              I played alongside Samuel (Ulziibayar) and used the guzheng to demonstrate what
              Chinese and Mongolian zithers have in common.
            </p>
            <a className={styles.link} href={steppeReportUrl}>
              Read the University of Leeds report <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </article>
        <article className={styles.feature}>
          <figure data-reveal="visual">
            <a href={cultureUnboxed.storyHref} className={styles.cover} aria-label="Explore the Culture Unboxed photo essay">
              <Image
                src={`${cultureUnboxedImages}/conversation.webp`}
                alt="Lijun Zhang, microphone in hand, introducing two performers on stage at Culture Unboxed."
                width={1440}
                height={1080}
                sizes="(max-width: 760px) 89vw, (max-width: 1440px) 41vw, 590px"
              />
              <span aria-hidden="true"><ArrowUpRight size={19} /></span>
            </a>
            <figcaption>Introducing performers at Woodhouse Community Centre ·{' '}<time dateTime={cultureUnboxed.date}>12 December 2026</time></figcaption>
          </figure>
          <div className={styles.copy} data-reveal="copy">
            <p className={styles.label}>Co-organiser · Guzheng Artist</p>
            <h3>Culture Unboxed</h3>
            <p>
              Dr Ejiro Ikoko and I co-organised a free afternoon in Woodhouse with support
              from Oblong. Local residents shared Chinese, Nigerian and Indian traditions
              through music, dance, dress and craft.
            </p>
            <p>
              I played guzheng alongside pipa and erhu. Away from the stage, neighbours
              picked up calligraphy brushes and joined in the dancing.
            </p>
            <a className={styles.link} href={cultureUnboxed.storyHref}>
              Explore the photo essay <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </article>
      </section>

      <section id="research" className={styles.research} data-chapter aria-labelledby="research-title">
        <div className={styles.feature}>
          <div className={styles.copy} data-reveal="copy">
            <p className={`${styles.label} ${styles.sectionLabel}`}>
              <span className={styles.number} aria-hidden="true">02</span>
              Research · Sonic Belonging
            </p>
            <h2 id="research-title">
              <span>What can you see</span>
              <em>from the back row?</em>
            </h2>
            <p>
              As a PhD candidate at the University of Leeds, I’m interested in how the layout
              of a room affects who can take part. With support from the Healthy Buildings Network,
              we explored this question through three music and dance workshops in Leeds.
            </p>
            <p>
              At one workshop, some people at the back struggled to see the instruments and
              the dancers’ movements. In my report, I suggested arranging the chairs in a
              semicircle to give people a clearer view.
            </p>
            <div className={styles.actions}>
              <a className={styles.link} href={researchPoster.src} aria-haspopup="dialog" onClick={openPoster}>
                Read the poster <Maximize2 size={14} aria-hidden="true" />
              </a>
              <a className={styles.link} href={researchReportUrl}>
                Read my report <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
          <figure className={styles.poster} data-reveal="visual">
            <a
              href={researchPoster.src}
              className={styles.posterSheet}
              aria-label="Read the Sonic Belonging poster"
              aria-haspopup="dialog"
              onClick={openPoster}
            >
              <Image
                src={researchPoster.src}
                alt={researchPoster.alt}
                width={researchPoster.width}
                height={researchPoster.height}
                sizes="(max-width: 760px) 340px, 420px"
              />
              <span aria-hidden="true"><Maximize2 size={14} /> Read the poster</span>
            </a>
            <figcaption>Healthy Buildings Network · 2026</figcaption>
          </figure>
        </div>
        <PosterViewer ref={posterViewerRef} />
      </section>
    </>
  )
}
