'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Menu, X } from 'lucide-react'
import { readDurationMs } from './motionUtils'
import { lockPageScroll } from './pageScrollLock'
import { Seal, SurnameSeal } from './SectionSeal'
import { useGlidingMark } from './useGlidingMark'
import styles from './page.module.css'

const navItems = [
  { href: '#practice', label: 'Selected work', sign: '策划' },
  { href: '#research', label: 'Research', sign: '研究' },
  { href: '#archive', label: 'Archive', sign: '纪事' },
  { href: '#videos', label: 'Music', sign: '听筝' },
  { href: '#media', label: 'Press', sign: '报道' },
]
const mobileItems = [...navItems, { href: '#contact', label: 'Collaborate', sign: '雅集' }]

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
  const menuVisible = menuState !== 'closed'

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

  // Release the destination before keyboard navigation moves focus there.
  useLayoutEffect(() => {
    if (!menuOpen) return
    const background = document.querySelectorAll<HTMLElement>('main, footer')
    const available = Array.from(background).filter((element) => !element.inert)
    available.forEach((element) => { element.inert = true })
    menuButtonRef.current?.focus({ preventScroll: true })
    return () => available.forEach((element) => { element.inert = false })
  }, [menuOpen])

  useEffect(() => {
    if (!menuVisible) return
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
  }, [closeMenu, menuVisible])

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

    // A thin band at the reading line also works for chapters several screens tall.
    let observer: IntersectionObserver
    const observe = () => {
      observer?.disconnect()
      const top = Math.round(window.innerHeight * .36)
      observer = new IntersectionObserver(updateActiveSection, {
        rootMargin: `-${top}px 0px -${window.innerHeight - top - 1}px 0px`,
      })
      navigableSections.forEach((section) => observer.observe(section))
      updateActiveSection()
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [])

  return (
    <header className={styles.header}>
      <a href="#home" className={styles.skipLink} tabIndex={menuVisible ? -1 : 0}>Skip to content</a>
      <a href="#home" className={styles.identity} onClick={closeMenu}>
        <SurnameSeal />
        <strong>LIJUN ZHANG</strong>
      </a>

      <nav ref={desktopNavRef} className={styles.desktopNav} aria-label="Primary navigation">
        {navItems.map((item) => (
          <a
            href={item.href}
            tabIndex={0}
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
        tabIndex={0}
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
        aria-controls={menuVisible ? 'mobile-navigation' : undefined}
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
          inert={!menuOpen}
        >
          {/* Keep menu links in the Tab sequence even when WebKit skips ordinary links. */}
          {mobileItems.map((item) => (
            <a
              href={item.href}
              tabIndex={0}
              className={activeSection === item.href.slice(1) ? styles.navActive : undefined}
              aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
              key={item.href}
              onClick={closeMenu}
            >
              <Seal sign={item.sign} />
              {item.label}
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
