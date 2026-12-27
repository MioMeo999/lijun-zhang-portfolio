'use client'

import { type MouseEvent, type PointerEvent, type ReactNode, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUpRight, Maximize2, Play } from 'lucide-react'
import { cultureUnboxed, cultureUnboxedImages } from '@/data/cultureUnboxed'
import { engagementArchive, steppeReportUrl } from '@/data/portfolioEngagements'
import { HeroPortrait } from './HeroPortrait'
import { carryPhotoAcross } from './photoTransition'
import { PosterViewer, type PosterViewerHandle } from './PosterViewer'
import { Gloss, Seal, SectionSeal } from './SectionSeal'
import { SourceLinks } from './SourceLinks'
import styles from './PortfolioOpening.module.css'

const researchReportUrl = 'https://www.healthybuildingsnetwork.org/blog/sonic-belonging.html'

const researchPoster = {
  src: '/images/research/sonic-belonging-poster.png',
  width: 862,
  height: 1825,
  title: 'Sonic Belonging · Workshop report',
  alt: 'Sonic Belonging workshop report poster: how three music and dance workshops in Leeds explored calm, connection and belonging in shared spaces.',
}

// The three workshops, as set out on the poster. `at` is where each one sits down
// the sheet, so the reader can open at that point.
const researchWorkshops = [
  { band: 1, name: 'Campus wellbeing', detail: '4 June · Wellbeing Hub, University of Leeds', at: .2 },
  { band: 2, name: 'Community connection', detail: '22 June · Beeston Village Community Centre', at: .37 },
  { band: 3, name: 'Cross-cultural fusion', detail: '26 June · Chinese music and Indian dance', at: .53 },
]

const steppeSources = [
  {
    kind: 'Listing',
    name: 'Leeds Libraries',
    href: 'https://www.ticketsource.com/leedslibraryevents/echoes-of-the-steppe-a-journey-through-mongolian-music-dance-and-living-heritage/e-mgrgpjj',
  },
  {
    kind: 'Announcement',
    name: 'City of Languages',
    href: 'https://leedscityoflanguages.leeds.ac.uk/events/concert-echoes-of-the-steppe-a-journey-through-mongolian-music-dance-and-living-heritage/',
  },
  { kind: 'Report', name: 'University of Leeds', href: steppeReportUrl },
]

const cultureSources = [
  { kind: 'Photo essay', name: 'Inside the afternoon', href: cultureUnboxed.storyHref },
  { kind: 'Event page', name: 'Eventbrite', href: cultureUnboxed.link },
]

// Moments from the photo essay, leafed through by moving across its cover.
const cultureMoments = [
  { file: 'ensemble.webp', caption: 'Playing with pipa and erhu' },
  { file: 'calligraphy.webp', caption: 'At the calligraphy table' },
  { file: 'join-in.webp', caption: 'Joining in the dancing' },
]

// What a visitor should know within the first screen or two. Every claim is
// supported by the section it leads to.
const achievements = [
  {
    kind: 'led',
    label: 'Programmes led',
    title: 'Echoes of the Steppe',
    text: 'Coordinated and hosted with Leeds Libraries for the Leeds City of Languages Festival.',
    href: '#practice',
  },
  {
    kind: 'workshop',
    label: 'Research funding secured',
    title: 'Early-career grant',
    text: 'Awarded by the Healthy Buildings Network, University of Leeds, for three music and dance workshops.',
    href: '#research',
  },
  {
    kind: 'performance',
    label: 'International stage and press',
    title: 'Vision China, London',
    text: 'Opened China Daily’s forum in an ensemble. My work has also featured on CCTV, CGTN and in People’s Daily.',
    href: '#media',
  },
  {
    kind: 'community',
    label: 'Community reach',
    title: `${engagementArchive.length} events since 2024`,
    text: 'In libraries, schools, community centres and city festivals across Leeds, York, Manchester and London.',
    href: '#archive',
  },
]

const researchFacts = [
  ['3', 'workshops led, on campus and in the community'],
  ['9', 'musicians and dancers brought together'],
  ['6', 'principles for music-friendly shared spaces'],
]

type Part = 'coordinate' | 'host' | 'play'

/**
 * A phrase that shows what I do. `part` ties it to the role above the title that
 * it is evidence for: pointing at either one brings out the other.
 */
function Skill({ part, children }: { part?: Part; children: ReactNode }) {
  return <strong className={styles.key} data-part={part}>{children}</strong>
}

function Roles({ roles }: { roles: { name: string; part: Part }[] }) {
  return (
    <p className={styles.label}>
      {roles.map(({ name, part }, index) => (
        <span key={name}>
          {index > 0 && ' · '}
          <span data-role={part}>{name}</span>
        </span>
      ))}
    </p>
  )
}

export function PortfolioOpening({
  onListen,
}: {
  /** Plays the first performance video on the page. */
  onListen: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  // 0 is the cover itself; the rest are cultureMoments.
  const [moment, setMoment] = useState(0)
  const leafThrough = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse') return
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const views = cultureMoments.length + 1
    setMoment(Math.min(views - 1, Math.max(0, Math.floor(((event.clientX - left) / width) * views))))
  }
  const posterViewerRef = useRef<PosterViewerHandle>(null)

  // Both poster links stay real links, so a modifier click still opens the image itself.
  const openPoster = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    posterViewerRef.current?.open(researchPoster, event.currentTarget)
  }
  const openPosterAt = (at: number, trigger: HTMLElement) => {
    posterViewerRef.current?.open({ ...researchPoster, at }, trigger)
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
            I <Skill>plan and host intercultural events</Skill> with artists and community groups.
            Whether I’m introducing a dancer or playing the guzheng, I invite people to listen,
            ask questions and join in.
          </p>
          <div className={styles.actions}>
            <a href="#practice">Selected work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className={styles.link} href="#videos" aria-haspopup="dialog" onClick={onListen}>
              <Play size={11} fill="currentColor" aria-hidden="true" /> Hear the guzheng
            </a>
          </div>
        </div>
        <HeroPortrait />
      </section>

      <section className={styles.achievements} aria-label="Highlights">
        <ul>
          {achievements.map((item) => (
            <li key={item.href} data-kind={item.kind} data-reveal="copy">
              <a href={item.href}>
                <small>{item.label}</small>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
                <ArrowDown size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="practice" aria-labelledby="selected-work" className={styles.work} data-chapter>
        <div className={styles.heading} id="story">
          <Seal sign="作" />
          <h2 id="selected-work">Selected work</h2>
          <span className={styles.headingGloss}><Gloss reading="zuò" meaning="to make" /></span>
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
            <Roles
              roles={[
                { name: 'Coordinator', part: 'coordinate' },
                { name: 'Host', part: 'host' },
                { name: 'Guzheng Artist', part: 'play' },
              ]}
            />
            <h3>Echoes of the Steppe</h3>
            <p>
              I <Skill part="host">coordinated and hosted</Skill> an afternoon of Mongolian music, dance
              and storytelling with Leeds Libraries. The programme{' '}
              <Skill part="coordinate">brought together eight artists and cultural practitioners</Skill>{' '}
              for the Leeds City of Languages Festival.
            </p>
            <p>
              Tong Gulong helped shape the programme and taught visitors greetings in Mongolian.
              I played alongside Samuel (Ulziibayar) and{' '}
              <Skill part="play">used the guzheng to demonstrate</Skill> what Chinese and Mongolian
              zithers have in common.
            </p>
            <SourceLinks label="Where Echoes of the Steppe was announced and reported" links={steppeSources} />
          </div>
        </article>
        <article className={styles.feature}>
          <figure data-reveal="visual">
            <a
              href={cultureUnboxed.storyHref}
              className={`${styles.cover} ${styles.moments}`}
              onPointerMove={leafThrough}
              onPointerLeave={() => setMoment(0)}
              onClick={(event) => carryPhotoAcross(event, event.currentTarget)}
              aria-label="Explore the Culture Unboxed photo essay"
            >
              <Image
                src={`${cultureUnboxedImages}/conversation.webp`}
                alt="Lijun Zhang, microphone in hand, introducing two performers on stage at Culture Unboxed."
                width={1440}
                height={1080}
                sizes="(max-width: 760px) 89vw, (max-width: 1440px) 41vw, 590px"
              />
              {cultureMoments.map((photo, index) => (
                <Image
                  key={photo.file}
                  className={styles.moment}
                  data-shown={moment === index + 1 ? '' : undefined}
                  src={`${cultureUnboxedImages}/${photo.file}`}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 89vw, (max-width: 1440px) 41vw, 590px"
                />
              ))}
              <span className={styles.leaves} aria-hidden="true">
                {[0, ...cultureMoments.map((_, index) => index + 1)].map((view) => (
                  <i key={view} data-current={moment === view ? '' : undefined} />
                ))}
              </span>
              <span aria-hidden="true"><ArrowUpRight size={19} /></span>
            </a>
            <figcaption>
              {moment ? cultureMoments[moment - 1].caption : 'Introducing performers at Woodhouse Community Centre'}
              {' '}· <time dateTime={cultureUnboxed.date}>12 December 2026</time>
            </figcaption>
          </figure>
          <div className={styles.copy} data-reveal="copy">
            <Roles
              roles={[
                { name: 'Co-organiser', part: 'coordinate' },
                { name: 'Guzheng Artist', part: 'play' },
              ]}
            />
            <h3>Culture Unboxed</h3>
            <p>
              Dr Ejiro Ikoko and I{' '}
              <Skill part="coordinate">co-organised a free afternoon</Skill> in Woodhouse with support
              from Oblong. Local residents{' '}
              <Skill part="coordinate">shared Chinese, Nigerian and Indian traditions</Skill> through
              music, dance, dress and craft.
            </p>
            <p>
              I <Skill part="play">played guzheng alongside pipa and erhu</Skill>. Away from the stage,
              neighbours picked up calligraphy brushes and joined in the dancing.
            </p>
            <SourceLinks label="More about Culture Unboxed" links={cultureSources} />
          </div>
        </article>
      </section>

      <section id="research" className={styles.research} data-chapter aria-labelledby="research-title">
        <div className={styles.feature}>
          <div className={styles.copy} data-reveal="copy">
            <SectionSeal className={styles.researchSeal} sign="问" reading="wèn" meaning="to ask" label="Research · Sonic Belonging" reveal={false} />
            <h2 id="research-title">
              <span>What can you see</span>
              <em>from the back row?</em>
            </h2>
            <div className={styles.grant}>
              <Seal sign="研" className={styles.grantSeal} />
              <p>
                <small>Research grant secured</small>
                <strong>Early-Career Researcher Small Grant</strong>
                Healthy Buildings Network, University of Leeds · 2026
              </p>
            </div>
            <p>
              As a PhD candidate at the University of Leeds, I’m interested in how the layout of a
              room affects who can take part. I <Skill>secured the funding and led the project</Skill>,
              working with Health for All and the University’s Wellbeing Hub to put the question to
              the test in three rooms.
            </p>
            <dl className={styles.facts}>
              {researchFacts.map(([figure, text]) => (
                <div key={text}>
                  <dt>{figure}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <ol className={styles.workshops}>
              {researchWorkshops.map((workshop) => (
                <li key={workshop.band}>
                  <button
                    type="button"
                    data-band={workshop.band}
                    aria-haspopup="dialog"
                    onClick={(event) => openPosterAt(workshop.at, event.currentTarget)}
                  >
                    <span aria-hidden="true">{workshop.band}</span>
                    <span>
                      <strong>{workshop.name}</strong>
                      <small>{workshop.detail}</small>
                    </span>
                    <Maximize2 size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
            <p className={styles.after}>
              At one workshop, some people at the back struggled to see the instruments and the
              dancers’ movements. In my report, I{' '}
              <Skill>suggested arranging the chairs in a semicircle</Skill> to give people a clearer view.
            </p>
            <div className={styles.actions}>
              <a className={styles.link} href={researchReportUrl}>
                Read my report <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a className={styles.link} href={researchPoster.src} aria-haspopup="dialog" onClick={openPoster}>
                View the poster <Maximize2 size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
          <figure className={styles.poster} data-reveal="visual">
            <a href={researchReportUrl} className={styles.posterMount} aria-label="Read the Sonic Belonging report">
              <span className={styles.posterSheet}>
                <Image
                  src={researchPoster.src}
                  alt={researchPoster.alt}
                  width={researchPoster.width}
                  height={researchPoster.height}
                  sizes="(max-width: 760px) 340px, 390px"
                />
                <span className={styles.spot} aria-hidden="true" />
              </span>
              <span className={styles.plaque}>
                <span>
                  <small>Project report · 2026</small>
                  Read the report
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </a>
          </figure>
        </div>
        <PosterViewer ref={posterViewerRef} />
      </section>
    </>
  )
}
