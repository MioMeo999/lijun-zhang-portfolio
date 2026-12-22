import type { Metadata } from 'next'
import localFont from 'next/font/local'

/*
 * Type for the ink exploration.
 *
 * Three voices, the way a painting carries three hands: the brush (display),
 * the writing (reading), and the seal-side annotation (micro).
 *
 * Cormorant Garamond stays from the current site — its 300 weight is the
 * closest thing Latin type has to a fine brush line, and keeping it means the
 * exploration still sounds like the same person. Literata replaces Archivo for
 * reading: it is a text face built for long-form screen reading and it carries
 * the warmth of something printed rather than rendered. Inter, only ever small
 * and only ever tracked out, does the annotation work.
 */

const display = localFont({
  src: [
    { path: '../fonts/cormorant-garamond-variable.woff2', weight: '300 400', style: 'normal' },
    { path: '../fonts/cormorant-garamond-variable-italic.woff2', weight: '300 400', style: 'italic' },
  ],
  variable: '--ink-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const reading = localFont({
  src: [
    { path: '../fonts/literata-variable.woff2', weight: '300 500', style: 'normal' },
    { path: '../fonts/literata-variable-italic.woff2', weight: '300 500', style: 'italic' },
  ],
  variable: '--ink-reading',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const micro = localFont({
  src: [
    { path: '../fonts/inter-variable.woff2', weight: '300 500', style: 'normal' },
  ],
  variable: '--ink-micro',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const metadata: Metadata = {
  title: 'Ink & Resonance — visual exploration',
  description:
    'A design exploration for the portfolio of Lijun Zhang, translating the compositional logic of Chinese ink painting into a contemporary web language.',
  robots: { index: false, follow: false },
}

export default function InkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${display.variable} ${reading.variable} ${micro.variable}`}>
      {children}
    </div>
  )
}
