'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { readDurationMs } from './motionUtils'
import { lockPageScroll } from './pageScrollLock'
import { Seal } from './SectionSeal'
import { useGlidingMark } from './useGlidingMark'
import styles from './page.module.css'

const navItems = [
  { href: '#practice', label: 'Selected work' },
  { href: '#research', label: 'Research' },
  { href: '#archive', label: 'Archive' },
  { href: '#videos', label: 'Music' },
  { href: '#media', label: 'Press' },
]

/**
 * The header owns the current section and the phone menu. Both change while the
 * page is scrolling, so keeping them here means only the header re-renders, not
 * the whole portfolio.
 */
export function SiteHeader() {
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileNavRef = useRef<HTMLElement>(null)
  const menuTimerRef = useRef<number | undefined>(undefined)
  // The menu stays mounted while it leaves so its exit can play.
  const [menuState, setMenuState] = useState<'closed' | 'open' | 'closing'>('closed')
  const [activeSection, setActiveSection] = useState('')
  const desktopNavRef = useRef<HTMLElement>(null)
  useGlidingMark(desktopNavRef, 'a', 'a[aria-current]', activeSection)

  const menuOpen = menuState === 'open'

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
    if (!('IntersectionObserver' in window)) return

    const navigableSections = [...navItems.map((item) => item.href), '#contact']
      .map((href) => document.querySelector<HTMLElement>(href))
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

  return (
    <header className={styles.header}>
      <a href="#home" className={styles.skipLink}>Skip to content</a>
      <a href="#home" className={styles.identity} aria-label="Lijun Zhang, home">
        <Seal sign="张" className={styles.brandSeal} />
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
          {[...navItems, { href: '#contact', label: 'Collaborate' }].map((item) => (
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
        </nav>
      )}
    </header>
  )
}
