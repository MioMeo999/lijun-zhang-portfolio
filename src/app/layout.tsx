import type { Metadata, Viewport } from 'next'
import { Archivo, Cormorant_Garamond } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'

const siteUrl = 'https://lijun-zhang-portfolio.vercel.app'
const siteTitle = 'Lijun Zhang — Cultural Practitioner, Intercultural Facilitator & Guzheng Artist'
const siteDescription =
  'Lijun Zhang plans and hosts intercultural events with artists and communities in Leeds. Explore community projects, research on belonging and guzheng performances.'

const structureSans = localFont({
  src: './fonts/jost-variable.ttf',
  weight: '300 500',
  variable: '--font-sans',
  display: 'swap',
})

const displaySerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

const bodySans = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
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
    <html lang="en-GB" className={`${structureSans.variable} ${displaySerif.variable} ${bodySans.variable}`}>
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
