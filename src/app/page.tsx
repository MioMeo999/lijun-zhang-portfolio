'use client'

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import Image from 'next/image'
import {
  ArrowUpRight,
  CalendarDays,
  createLucideIcon,
  Mail,
  MapPin,
  Menu,
  Play,
  X,
} from 'lucide-react'
import {
  performanceVideos,
  pressItems,
} from '@/data/portfolioMedia'
import { engagementArchive } from '@/data/portfolioEngagements'
import styles from './page.module.css'
import { ArchiveMemoirModal, type ArchiveMemoirModalHandle } from './ArchiveMemoirModal'
import { PressVideoModal, type PressVideoModalHandle } from './PressVideoModal'
import { PortfolioOpening } from './PortfolioOpening'
import { ContactQrCodes } from './ContactQrCodes'
import {
  engagementRole,
  formatEngagementDate,
  preloadMemoirImage,
  wideArchiveImages,
} from './archiveShared'
import { readDurationMs } from './motionUtils'
import { lockPageScroll } from './pageScrollLock'
import { useGlidingMark } from './useGlidingMark'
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

const sortedEngagements = [...engagementArchive].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
)
// An even count keeps the two-column phone grid square at the bottom, and ten
// cards close the last row of the twelve-column desktop grid.
const ARCHIVE_PREVIEW_COUNT = 10
const archivePreviewItems = sortedEngagements.slice(0, ARCHIVE_PREVIEW_COUNT)
const archiveRemainingItems = sortedEngagements.slice(ARCHIVE_PREVIEW_COUNT)
const archiveStart = sortedEngagements[sortedEngagements.length - 1]?.date
const archiveEnd = sortedEngagements[0]?.date
const archiveMonth = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const archiveDateRange = archiveStart && archiveEnd
  ? `${archiveMonth.format(new Date(archiveStart))}—${archiveMonth.format(new Date(archiveEnd))}`
  : ''

// Each opens an email with its subject filled in.
const enquiries = [
  ['A programme', 'A cultural programme'],
  ['A workshop', 'A workshop'],
  ['A performance', 'A guzheng performance'],
].map(([name, subject]) => ({
  kind: 'Email me about',
  name,
  href: `mailto:zhanglijun109@gmail.com?subject=${encodeURIComponent(subject)}`,
}))

const navItems = [
  { href: '#practice', label: 'Selected work' },
  { href: '#research', label: 'Research' },
  { href: '#archive', label: 'Archive' },
  { href: '#videos', label: 'Music' },
  { href: '#media', label: 'Press' },
]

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

const portraitArchiveImages = new Set([
  '/images/timeline/echoes-of-the-steppe-2026.jpg',
  '/images/timeline/discover-guzheng-performance-2026.jpg',
  '/images/timeline/wu-fest-acoustic-2025.jpg',
  '/images/timeline/harrogate-grammar-school-2025.jpg',
  '/images/timeline/york-resident-festival-2026.jpg',
  '/images/timeline/world-unite-acoustic-2025.jpg',
  '/images/timeline/sonic-belonging-2026.jpg',
  '/images/timeline/silk-road-workshop-2026.jpg',
])

const tallArchiveImages = new Set([
  '/images/timeline/wu-fest-acoustic-2025.jpg',
])

const archiveAnchorIds = new Set([
  'dragon-boat-festival-2026',
  'summer-celebration-2026',
  'sonic-belonging-2026',
  '6',
  '8',
  '12',
])

const archiveFeatureIds = new Set([
  '19',
  '2',
  '9',
  '11',
  '13',
  '18',
])

// Cards that span both phone columns. Keep the preview's wide cards to an even
// position so its last two cards (09, 10) still pair up.
const archiveMobileWideIds = new Set([
  '6',
  '8',
  '12',
  '18',
])

const archiveImagePositions: Record<string, string> = {
  'dragon-boat-festival-2026': 'center 44%',
  'summer-celebration-2026': 'center 46%',
  'sonic-belonging-2026': 'center 70%',
  'manchester-mid-autumn-2026': '36% center',
  'york-new-student-welcome-2026': '43% center',
  '19': 'center 30%',
  '6': 'center 42%',
  '8': 'center 42%',
  '9': 'center 30%',
  '12': 'center 44%',
  '13': 'center 28%',
}

export default function InkResonancePage() {
  const siteRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef<HTMLSpanElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileNavRef = useRef<HTMLElement>(null)
  const menuTimerRef = useRef<number | undefined>(undefined)
  const memoirModalRef = useRef<ArchiveMemoirModalHandle>(null)
  const pressVideoModalRef = useRef<PressVideoModalHandle>(null)
  // The menu stays mounted while it leaves so its exit can play.
  const [menuState, setMenuState] = useState<'closed' | 'open' | 'closing'>('closed')
  const [activeSection, setActiveSection] = useState('')
  const [activePressId, setActivePressId] = useState(pressItems[0].id)

  const desktopNavRef = useRef<HTMLElement>(null)
  useGlidingMark(desktopNavRef, 'a', 'a[aria-current]', activeSection)
  const pressTabsRef = useRef<HTMLDivElement>(null)
  useGlidingMark(pressTabsRef, 'label', '[aria-selected="true"]', activePressId)

  const menuOpen = menuState === 'open'
  const featuredVideos = performanceVideos.filter((video) => video.featured)
  const additionalVideos = performanceVideos.filter((video) => !video.featured)
  const openMemoir = useCallback(
    (item: (typeof engagementArchive)[number], trigger: HTMLButtonElement) => {
      // The card's thumbnail is already on screen; the dialog shows it until its own photo arrives.
      const thumbSrc = trigger.querySelector('img')?.currentSrc ?? ''
      memoirModalRef.current?.open(item, trigger, thumbSrc)
    },
    [],
  )

  const closeMenu = useCallback(() => {
    setMenuState((state) => (state === 'open' ? 'closing' : state))
  }, [])

  const toggleMenu = () => {
    if (menuState === 'open') closeMenu()
    else {
      window.clearTimeout(menuTimerRef.current)
      setMenuState('open')
    }
  }

  const renderArchiveMemoirCard = (
    item: (typeof engagementArchive)[number],
    index: number,
  ) => {
    const isPortrait = portraitArchiveImages.has(item.images[0])
    const isWide = wideArchiveImages.has(item.images[0])
    const isTall = tallArchiveImages.has(item.images[0])
    const warmModalPhoto = () => preloadMemoirImage(item.images[0])
    const contents = (
      <>
        <span className={styles.archiveMemoirPhoto}>
          <Image
            src={item.images[0]}
            alt={item.imageAlt ?? item.event}
            fill
            sizes="(max-width: 560px) 88vw, (max-width: 800px) 48vw, (max-width: 1050px) 42vw, 31vw"
            loading="lazy"
            style={{ objectPosition: archiveImagePositions[item.id] ?? 'center' }}
          />
        </span>
        <span className={styles.archiveMemoirCaption}>
          <span className={styles.archiveMemoirMeta}>
            <time dateTime={item.date}>{formatEngagementDate(item.date)}</time>
            <span aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
              {!item.storyHref && <ArrowUpRight size={14} />}
            </span>
          </span>
          <span className={styles.archiveMemoirType}>{engagementRole(item)}</span>
          <strong>{item.event}</strong>
          <span className={styles.archiveMemoirLocation}>
            <MapPin size={12} />{item.venue}
          </span>
          {item.storyHref && (
            <span className={styles.archiveStoryAction}>Read the story <ArrowUpRight size={13} /></span>
          )}
        </span>
      </>
    )

    return (
      <article
        className={[
          styles.archiveMemoirCard,
          isPortrait ? styles.archiveMemoirCardPortrait : '',
          isWide ? styles.archiveMemoirCardWide : '',
          isTall ? styles.archiveMemoirCardTall : '',
          archiveAnchorIds.has(item.id) ? styles.archiveMemoirCardAnchor : '',
          archiveFeatureIds.has(item.id) ? styles.archiveMemoirCardFeature : '',
          archiveMobileWideIds.has(item.id) ? styles.archiveMemoirCardMobileWide : '',
        ].filter(Boolean).join(' ')}
        key={item.id}
        data-reveal="visual"
        onPointerEnter={item.storyHref ? undefined : warmModalPhoto}
        onPointerDown={item.storyHref ? undefined : warmModalPhoto}
        onFocus={item.storyHref ? undefined : warmModalPhoto}
      >
        <span className={styles.archiveMemoirPin} aria-hidden="true" />
        {item.storyHref ? (
          <a href={item.storyHref} className={styles.archiveEntry} aria-label={`Read the story of ${item.event}`}>
            {contents}
          </a>
        ) : (
          <button
            type="button"
            className={styles.archiveEntry}
            aria-label={`Open details for ${item.event}`}
            aria-haspopup="dialog"
            onClick={(event) => openMemoir(item, event.currentTarget)}
          >
            {contents}
          </button>
        )}
      </article>
    )
  }

  useSiteMotion(siteRef, scrollProgressRef)

  // Lock the page for as long as the menu is on screen (including its exit), and
  // let Escape dismiss it.
  useEffect(() => {
    if (menuState === 'closed') return

    const unlock = lockPageScroll()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu()
        menuButtonRef.current?.focus({ preventScroll: true })
      }
    }
    const desktop = window.matchMedia('(min-width: 801px)')
    desktop.addEventListener('change', closeMenu)
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      unlock()
      desktop.removeEventListener('change', closeMenu)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [closeMenu, menuState])

  // The menu is removed once its exit has played (or at once for reduced motion).
  useEffect(() => {
    if (menuState !== 'closing') return

    const exitMs = mobileNavRef.current
      ? readDurationMs(
          window.getComputedStyle(mobileNavRef.current).getPropertyValue('--menu-exit'),
          220,
        )
      : 220
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    menuTimerRef.current = window.setTimeout(
      () => setMenuState('closed'),
      reducedMotion ? 0 : exitMs + 30,
    )

    return () => window.clearTimeout(menuTimerRef.current)
  }, [menuState])

  useEffect(() => {
    const root = siteRef.current
    if (!root || !('IntersectionObserver' in window)) return

    const navigableSections = [
      ...navItems.map((item) => root.querySelector<HTMLElement>(item.href)),
      root.querySelector<HTMLElement>('#contact'),
    ]
      .filter((section): section is HTMLElement => Boolean(section))

    const updateActiveSection = () => {
      const readingLine = window.innerHeight * .36
      const bandTop = window.innerHeight * .28
      const bandBottom = window.innerHeight * .44
      const positions = navigableSections.map((section) => ({
        section,
        rect: section.getBoundingClientRect(),
      }))
      const current = positions.find(({ rect }) => rect.top <= readingLine && rect.bottom > readingLine)
        ?? positions.find(({ rect }) => rect.top < bandBottom && rect.bottom > bandTop)
      setActiveSection(current?.section.id ?? '')
    }

    const navigationObserver = new IntersectionObserver(
      updateActiveSection,
      { threshold: [0, 0.15, 0.35], rootMargin: '-28% 0px -56% 0px' },
    )

    navigableSections.forEach((section) => navigationObserver.observe(section))
    updateActiveSection()

    return () => navigationObserver.disconnect()
  }, [])

  useEffect(() => {
    const root = siteRef.current
    if (!root || !('ResizeObserver' in window)) return

    const grids = Array.from(
      root.querySelectorAll<HTMLElement>(`.${styles.archiveMemoirGrid}`),
    )
    const cards = grids.flatMap((grid) =>
      Array.from(grid.querySelectorAll<HTMLElement>(`.${styles.archiveMemoirCard}`)),
    )
    let layoutFrame: number | null = null

    const balanceArchiveRows = () => {
      grids.forEach((grid) => {
        const gridStyles = window.getComputedStyle(grid)
        const rowHeight = Number.parseFloat(gridStyles.gridAutoRows)
        const rowGap = Number.parseFloat(gridStyles.rowGap)

        if (!rowHeight || Number.isNaN(rowGap)) return

        grid.querySelectorAll<HTMLElement>(`.${styles.archiveMemoirCard}`).forEach((card) => {
          if (!card.offsetParent) return

          const cardStyles = window.getComputedStyle(card)
          const tilt = Math.abs(
            Number.parseFloat(cardStyles.getPropertyValue('--memoir-tilt')) || 0,
          )
          const lift = Math.abs(
            Number.parseFloat(cardStyles.getPropertyValue('--memoir-lift')) || 0,
          )
          const rotatedEdge = Math.sin((tilt * Math.PI) / 180) * card.offsetWidth
          const breathingRoom = window.innerWidth <= 700 ? 14 : 24
          const visualHeight = card.offsetHeight + lift + rotatedEdge + breathingRoom
          const rowSpan = Math.ceil((visualHeight + rowGap) / (rowHeight + rowGap))

          card.style.gridRowStart = `span ${rowSpan}`
          card.style.gridRowEnd = 'auto'
        })
      })
    }

    const scheduleArchiveBalance = () => {
      if (layoutFrame !== null) window.cancelAnimationFrame(layoutFrame)
      layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null
        balanceArchiveRows()
      })
    }

    const cardObserver = new ResizeObserver(scheduleArchiveBalance)
    cards.forEach((card) => cardObserver.observe(card))
    root.querySelectorAll<HTMLDetailsElement>(`.${styles.archiveMore}`).forEach((details) => {
      details.addEventListener('toggle', scheduleArchiveBalance)
    })
    window.addEventListener('resize', scheduleArchiveBalance)
    document.fonts.ready.then(scheduleArchiveBalance)
    scheduleArchiveBalance()

    return () => {
      if (layoutFrame !== null) window.cancelAnimationFrame(layoutFrame)
      cardObserver.disconnect()
      root.querySelectorAll<HTMLDetailsElement>(`.${styles.archiveMore}`).forEach((details) => {
        details.removeEventListener('toggle', scheduleArchiveBalance)
      })
      window.removeEventListener('resize', scheduleArchiveBalance)
    }
  }, [])

  return (
    <div className={styles.site} ref={siteRef}>
      <span className={styles.scrollProgress} aria-hidden="true">
        <span ref={scrollProgressRef} />
      </span>
      <header className={styles.header}>
        <a href="#home" className={styles.identity} aria-label="Lijun Zhang, home">
          <span className={styles.brandDot} aria-hidden="true" />
          <strong>LIJUN ZHANG</strong>
        </a>

        <nav ref={desktopNavRef} className={styles.desktopNav} aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              href={item.href}
              className={activeSection === item.href.slice(1) ? styles.navActive : undefined}
              aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
              key={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className={styles.headerCta}
          aria-current={activeSection === 'contact' ? 'location' : undefined}
        >
          Collaborate <ArrowUpRight size={15} />
        </a>

        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuButton}
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {menuState !== 'closed' && (
          <nav
            id="mobile-navigation"
            ref={mobileNavRef}
            className={`${styles.mobileNav} ${menuState === 'closing' ? styles.mobileNavClosing : ''}`}
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => (
              <a
                href={item.href}
                className={activeSection === item.href.slice(1) ? styles.navActive : undefined}
                aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
                key={item.href}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              className={activeSection === 'contact' ? styles.navActive : undefined}
              aria-current={activeSection === 'contact' ? 'location' : undefined}
              onClick={closeMenu}
            >
              Collaborate
            </a>
          </nav>
        )}
      </header>

      <main>
        <PortfolioOpening />

        <section id="archive" className={styles.archive} data-chapter>
          <div className={styles.archiveHead}>
            <div className={styles.sectionMarker} data-reveal="marker">
              <span>03</span>
              <p>ACTIVITY ARCHIVE</p>
            </div>
            <h2 data-reveal="heading">
              <span data-reveal-line>Rooms remembered,</span>
              <em data-reveal-line>in sound and colour.</em>
            </h2>
            <p data-reveal="copy">
              A collection of events I’ve helped organise, workshops I’ve taken part in
              and stages I’ve shared with other musicians.
            </p>
          </div>

          <div className={styles.archiveMemoirGrid} aria-label="Activity archive, newest to oldest">
            {archivePreviewItems.map(renderArchiveMemoirCard)}
          </div>
          <details className={styles.archiveMore}>
            <summary>
              View the full archive · {engagementArchive.length}
              <span aria-hidden="true">+</span>
            </summary>
            <div className={`${styles.archiveMemoirGrid} ${styles.archiveMemoirGridMore}`}>
              {archiveRemainingItems.map((item, index) => (
                renderArchiveMemoirCard(item, index + archivePreviewItems.length)
              ))}
            </div>
            <button
              type="button"
              className={styles.archiveLess}
              onClick={(event) => {
                // Closing from the far end would leave the reader stranded further
                // down the page, so bring the toggle back into view.
                const details = event.currentTarget.closest('details')
                const summary = details?.querySelector('summary')
                if (!details || !summary) return
                details.open = false
                summary.focus({ preventScroll: true })
                summary.scrollIntoView({ block: 'center', behavior: 'instant' })
              }}
            >
              Show fewer <span aria-hidden="true">−</span>
            </button>
          </details>
          <div className={styles.archiveFooter}>
            <p className={styles.archiveCount}>
              {engagementArchive.length} engagements{archiveDateRange ? ` · ${archiveDateRange}` : ''}
            </p>
            <p>Community · Workshops · Performance</p>
          </div>
        </section>

        <section id="videos" className={styles.videos} data-chapter>
          <div className={styles.videosHead}>
            <div className={styles.sectionMarkerLight} data-reveal="marker">
              <span>04</span>
              <p>PERFORMANCE VIDEOS</p>
            </div>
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
              <a
                key={video.id}
                href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                data-reveal="visual"
                className={index === 0 ? styles.videoLead : ''}
                aria-label={`Watch ${video.title} on YouTube (opens in a new tab)`}
              >
                <div className={styles.videoThumb}>
                  <img
                    src={video.thumbnailUrl || `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
                    }}
                  />
                  <span className={styles.videoWash} aria-hidden="true" />
                  <span className={styles.videoPlay}><Play size={18} fill="currentColor" /></span>
                  <span className={styles.videoIndex}>0{index + 1}</span>
                </div>
                <div className={styles.videoInfo}>
                  <span>{video.category}</span>
                  <h3>{video.title}</h3>
                  <small>Watch on YouTube <ArrowUpRight size={13} /></small>
                </div>
              </a>
            ))}
          </div>

          <details className={styles.videoMore}>
            <summary>
              View the complete collection · {performanceVideos.length}
              <span aria-hidden="true">+</span>
            </summary>
            <div className={`${styles.videoGrid} ${styles.videoGridExpanded}`}>
              {additionalVideos.map((video, index) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal="visual"
                  aria-label={`Watch ${video.title} on YouTube (opens in a new tab)`}
                >
                  <div className={styles.videoThumb}>
                    <img
                      src={video.thumbnailUrl || `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                      alt=""
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null
                        event.currentTarget.src = `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
                      }}
                    />
                    <span className={styles.videoPlay}><Play size={18} fill="currentColor" /></span>
                    <span className={styles.videoIndex}>
                      {String(index + featuredVideos.length + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className={styles.videoInfo}>
                    <span>{video.category}</span>
                    <h3>{video.title}</h3>
                    <small>Watch on YouTube <ArrowUpRight size={13} /></small>
                  </div>
                </a>
              ))}
            </div>
          </details>
        </section>

        <section id="media" className={styles.media} data-chapter>
          <div className={`${styles.mediaHead} ${styles.coverageHead}`}>
            <div className={`${styles.sectionMarker} ${styles.coverageMarker}`} data-reveal="marker">
              <span>05</span>
              <p>PRESS</p>
            </div>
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
                            pressVideoModalRef.current?.open(item, event.currentTarget)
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

        <section id="contact" className={styles.contact} data-chapter>
          <div className={styles.contactTopline} data-reveal="marker">
            <div className={styles.sectionMarker}>
              <span>06</span>
              <p>CONTACT</p>
            </div>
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
          <a href="mailto:zhanglijun109@gmail.com" className={styles.email} data-reveal="copy">
            <Mail size={24} />
            <span>zhanglijun109@gmail.com</span>
            <ArrowUpRight size={24} />
          </a>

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

      <ArchiveMemoirModal ref={memoirModalRef} />
      <PressVideoModal ref={pressVideoModalRef} />

      <footer className={styles.footer}>
        <a href="#home" className={styles.footerIdentity}>
          <span className={styles.seal}>LZ</span>
          <strong>LIJUN ZHANG</strong>
        </a>
        <p>Cultural Practitioner · Intercultural Facilitator · Guzheng Artist</p>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  )
}
