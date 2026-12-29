'use client'

import { useCallback, useRef } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  createLucideIcon,
  Mail,
  MapPin,
} from 'lucide-react'
import { performanceVideos } from '@/data/portfolioMedia'
import styles from './page.module.css'
import { ArchiveSection } from './ArchiveSection'
import { ClosingLandscape } from './ClosingLandscape'
import { CopyEmail } from './CopyEmail'
import { PressSection } from './PressSection'
import { SiteHeader } from './SiteHeader'
import { isPlainClick, type PlayableVideo, VideoModal, type VideoModalHandle } from './VideoModal'
import { cover, type PlayVideo, VideoProgramme, type VideoProgrammeHandle } from './VideoProgramme'
import { PortfolioOpening } from './PortfolioOpening'
import { ContactQrCodes } from './ContactQrCodes'
import { NameSeal, SectionSeal } from './SectionSeal'
import { SourceLinks } from './SourceLinks'
import { useSiteMotion } from './useSiteMotion'

const Instagram = createLucideIcon('Instagram', [
  ['rect', { width: '20', height: '20', x: '2', y: '2', rx: '5', ry: '5', key: 'instagram-frame' }],
  ['path', { d: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z', key: 'instagram-lens' }],
  ['line', { x1: '17.5', x2: '17.51', y1: '6.5', y2: '6.5', key: 'instagram-dot' }],
])

const Youtube = createLucideIcon('Youtube', [
  ['path', { d: 'M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17', key: 'youtube-frame' }],
  ['path', { d: 'm10 15 5-3-5-3z', key: 'youtube-play' }],
])

const socialProfiles = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/miolijun999/',
    icon: Instagram,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@lijun6',
    icon: Youtube,
  },
]

// Each opens an email with its subject filled in.
const enquiries = [
  ['Plan', 'A programme', 'A cultural programme'],
  ['Learn', 'A workshop', 'A workshop'],
  ['Listen', 'A performance', 'A guzheng performance'],
].map(([kind, name, subject]) => ({
  kind,
  name,
  href: `mailto:zhanglijun109@gmail.com?subject=${encodeURIComponent(subject)}`,
}))

// The films that can be played here, one after another.
const playable = performanceVideos.filter((video) => !video.youtubeOnly)
const playlist: PlayableVideo[] = playable.map((video) => ({
  title: video.title,
  youtubeId: video.youtubeId,
  poster: cover(video),
}))

export default function InkResonancePage() {
  const siteRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef<HTMLSpanElement>(null)
  const videoModalRef = useRef<VideoModalHandle>(null)
  const programmeRef = useRef<VideoProgrammeHandle>(null)

  const playVideo: PlayVideo = useCallback((video, event) => {
    if (!isPlainClick(event)) return
    event.preventDefault()
    videoModalRef.current?.open(
      playlist[playable.indexOf(video)],
      event.currentTarget,
    )
  }, [])

  useSiteMotion(siteRef, scrollProgressRef)

  return (
    <div className={styles.site} ref={siteRef}>
      <span className={styles.scrollProgress} aria-hidden="true">
        <span ref={scrollProgressRef} />
      </span>
      <SiteHeader />

      <main>
        <PortfolioOpening onListen={(event) => playVideo(performanceVideos[0], event)} />

        <ArchiveSection />

        <section id="videos" className={styles.videos} data-chapter>
          <div className={styles.videosHead}>
            <SectionSeal sign="听筝" label="Performance videos" />
            <div data-reveal="heading">
              <span data-reveal-line>Guzheng · Solo and ensemble</span>
              <h2>
                <span data-reveal-line>Watch the music</span>
                <em data-reveal-line>in motion.</em>
              </h2>
            </div>
            <p data-reveal="copy">
              Hear the guzheng on its own, alongside other Chinese instruments
              and in conversation with the kora, the piano and dance.
            </p>
          </div>

          <VideoProgramme ref={programmeRef} onPlay={playVideo} />
        </section>

        <PressSection onPlay={(video, trigger) => videoModalRef.current?.open(video, trigger)} />

        <section id="contact" className={styles.contact} data-chapter>
          <div className={styles.contactTopline} data-reveal="marker">
            <SectionSeal sign="雅集" label="Contact" reveal={false} />
            <span>Events · Workshops · Performance</span>
          </div>
          <h2 data-reveal="heading">
            <span data-reveal-line>Who would you like</span>
            <em data-reveal-line>to bring together?</em>
          </h2>
          <p className={styles.invitation} data-reveal="copy">
            I welcome invitations to plan a cultural programme, lead a workshop or perform
            on the guzheng. Tell me about your audience, your venue and the idea you have in mind.
          </p>
          <div className={styles.enquiries} data-reveal="copy">
            <SourceLinks label="Start an email about" links={enquiries} />
          </div>
          <div className={styles.emailRow} data-reveal="copy">
            <a href="mailto:zhanglijun109@gmail.com" className={styles.email}>
              <Mail size={24} />
              <span>zhanglijun109@gmail.com</span>
            </a>
            <CopyEmail address="zhanglijun109@gmail.com" />
          </div>

          <div className={styles.contactLower} data-reveal="visual">
            <div className={styles.contactDetails}>
              <span><MapPin size={15} /> Leeds, United Kingdom</span>
              <span><CalendarDays size={15} /> Available for selected projects</span>
              <div className={styles.socialProfiles} aria-label="Social media profiles">
                {socialProfiles.map((profile) => {
                  const SocialIcon = profile.icon
                  return (
                    <a
                      href={profile.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit Lijun Zhang on ${profile.name}`}
                      key={profile.name}
                    >
                      <SocialIcon size={17} />
                      <span>{profile.name}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )
                })}
              </div>
            </div>
            <ContactQrCodes />
          </div>
          <ClosingLandscape />
        </section>
      </main>

      <VideoModal
        ref={videoModalRef}
        playlist={playlist}
        onShow={(index) => programmeRef.current?.bringOn(performanceVideos.indexOf(playable[index]))}
      />

      <footer className={styles.footer}>
        <a href="#home" className={styles.footerIdentity}>
          <NameSeal />
          <strong>LIJUN ZHANG</strong>
        </a>
        <p>Cultural Practitioner · Intercultural Facilitator · Guzheng Artist</p>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  )
}
