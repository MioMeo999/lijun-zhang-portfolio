import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const siteUrl = 'https://lijun-zhang-portfolio.vercel.app'
const siteTitle = 'Lijun Zhang — Cultural Practitioner, Intercultural Facilitator & Guzheng Artist'
const siteDescription =
  'Lijun Zhang plans and hosts intercultural events with artists and communities in Leeds. Explore cultural programmes, grant-funded research on belonging and guzheng performances.'

// Every typeface is kept in the project, so a build never waits on Google Fonts.
const structureSans = localFont({
  src: './fonts/jost-variable.woff2',
  weight: '300 500',
  variable: '--font-sans',
  display: 'swap',
})

const displaySerif = localFont({
  src: [
    { path: './fonts/cormorant-garamond-300.woff2', weight: '300', style: 'normal' },
    { path: './fonts/cormorant-garamond-300-italic.woff2', weight: '300', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const bodySans = localFont({
  src: [
    { path: './fonts/archivo-variable.woff2', weight: '400 600', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

// Song, the letterform of Chinese woodblock printing, for the seals and inscriptions.
// Cut down to the characters used (listed in SectionSeal.tsx); a new one needs a new subset.
const song = localFont({
  src: './fonts/noto-serif-sc-seal.woff',
  weight: '600',
  variable: '--font-song',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f4efe7',
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  icons: { icon: '/favicon.svg' },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    url: '/',
    siteName: 'Ink & Resonance',
    locale: 'en_GB',
    images: [
      {
        url: '/images/bg-home.jpg',
        width: 2400,
        height: 1600,
        alt: 'Lijun Zhang playing the guzheng under stage lights',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/images/bg-home.jpg'],
  },
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Lijun Zhang',
  alternateName: '张黎钧',
  url: siteUrl,
  image: `${siteUrl}/images/about-portrait.jpg`,
  jobTitle: ['Cultural Practitioner', 'Intercultural Facilitator', 'Guzheng Artist'],
  description: siteDescription,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Leeds',
    addressCountry: 'GB',
  },
  sameAs: [
    'https://www.instagram.com/miolijun999/',
    'https://www.youtube.com/@lijun6',
  ],
  knowsAbout: [
    'intercultural exchange',
    'cultural event planning',
    'guzheng performance',
    'community music',
    'cultural participation',
    'music and belonging research',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-GB" className={`${structureSans.variable} ${displaySerif.variable} ${bodySans.variable} ${song.variable}`}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  )
}
