'use client'

import { type MouseEvent, useCallback, useRef } from 'react'
import Image from 'next/image'
import {
  ArrowUpRight,
  CalendarDays,
  createLucideIcon,
  Mail,
  MapPin,
  Play,
} from 'lucide-react'
import { performanceVideos, type PerformanceVideo } from '@/data/portfolioMedia'
import styles from './page.module.css'
import { ArchiveSection } from './ArchiveSection'
import { CopyEmail } from './CopyEmail'
import { PressSection } from './PressSection'
import { SiteHeader } from './SiteHeader'
import { isPlainClick, VideoModal, type VideoModalHandle, youtubeUrl } from './VideoModal'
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

const featuredVideos = performanceVideos.filter((video) => video.featured)
const additionalVideos = performanceVideos.filter((video) => !video.featured)

type PlayVideo = (video: PerformanceVideo, event: MouseEvent<HTMLAnchorElement>) => void

function VideoCard({ video, isLead, onPlay }: { video: PerformanceVideo; isLead?: boolean; onPlay: PlayVideo }) {
  return (
    <a
      href={youtubeUrl(video.youtubeId)}
      target="_blank"
      rel="noopener noreferrer"
      data-reveal="visual"
      className={isLead ? styles.videoLead : undefined}
      aria-label={`Watch ${video.title}${video.youtubeOnly ? ' on YouTube (opens in a new tab)' : ''}`}
      aria-haspopup={video.youtubeOnly ? undefined : 'dialog'}
      onClick={video.youtubeOnly ? undefined : (event) => onPlay(video, event)}
    >
      <div className={styles.videoThumb}>
        <Image
          src={video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`}
          alt=""
          fill
          sizes={isLead ? '(max-width: 800px) 90vw, 60vw' : '(max-width: 800px) 90vw, 31vw'}
        />
        <span className={styles.videoPlay}><Play size={18} fill="currentColor" /></span>
      </div>
      <div className={styles.videoInfo}>
        <span>{video.category}{video.youtubeOnly && '\u00a0· on YouTube'}</span>
        <h3>{video.title}</h3>
        {video.note && <p>{video.note}</p>}
      </div>
    </a>
  )
}

export default function InkResonancePage() {
  const siteRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef<HTMLSpanElement>(null)
  const videoModalRef = useRef<VideoModalHandle>(null)

  const playVideo: PlayVideo = useCallback((video, event) => {
    if (!isPlainClick(event)) return
    event.preventDefault()
    videoModalRef.current?.open(
      { title: video.title, youtubeId: video.youtubeId },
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
        <PortfolioOpening onListen={(event) => playVideo(featuredVideos[0], event)} />

        <ArchiveSection />

        <section id="videos" className={styles.videos} data-chapter>
          <div className={styles.videosHead}>
            <SectionSeal sign="听" reading="tīng" meaning="to listen" label="Performance videos" />
            <div data-reveal="heading">
              <span data-reveal-line>Guzheng · Solo and ensemble</span>
              <h2>
                <span data-reveal-line>Watch the music</span>
                <em data-reveal-line>in motion.</em>
              </h2>
            </div>
            <p data-reveal="copy">
              Hear the guzheng on its own, alongside other Chinese instruments
              and in conversation with piano and dance.
            </p>
          </div>

          <div className={styles.videoGrid}>
            {featuredVideos.map((video, index) => (
              <VideoCard key={video.id} video={video} isLead={index === 0} onPlay={playVideo} />
            ))}
          </div>

          <details className={styles.videoMore}>
            <summary>
              View the complete collection · {performanceVideos.length}
              <span aria-hidden="true">+</span>
            </summary>
            <div className={`${styles.videoGrid} ${styles.videoGridExpanded}`}>
              {additionalVideos.map((video) => (
                <VideoCard key={video.id} video={video} onPlay={playVideo} />
              ))}
            </div>
          </details>
        </section>

        <PressSection onPlay={(video, trigger) => videoModalRef.current?.open(video, trigger)} />

        <section id="contact" className={styles.contact} data-chapter>
          <div className={styles.contactTopline} data-reveal="marker">
            <SectionSeal sign="聚" reading="jù" meaning="to gather" label="Contact" reveal={false} />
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
        </section>
      </main>

      <VideoModal ref={videoModalRef} />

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
