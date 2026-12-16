import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { cultureUnboxed, cultureUnboxedImages } from '@/data/cultureUnboxed'
import styles from './story.module.css'

const title = 'Culture Unboxed: A Community Cultural Celebration'
const description =
  'A photo essay from a resident-led afternoon of music, dance, traditional dress and making together at Woodhouse Community Centre in Leeds.'

export const metadata: Metadata = {
  title: `${title} | Lijun Zhang`,
  description,
  alternates: { canonical: cultureUnboxed.storyHref },
  openGraph: {
    title,
    description,
    url: cultureUnboxed.storyHref,
    type: 'article',
    images: [{ url: cultureUnboxed.images[0], width: 1800, height: 1013, alt: cultureUnboxed.imageAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [cultureUnboxed.images[0]],
  },
}

const photos = {
  ensemble: {
    filename: 'ensemble.webp',
    width: 1440,
    height: 1080,
    alt: 'Three musicians seated with a bowed instrument, guzheng and pipa beneath colourful bunting.',
    caption: 'Guzheng, pipa and erhu in performance.',
  },
  dance: {
    filename: 'dance.webp',
    width: 810,
    height: 1080,
    alt: 'A dancer in a red costume raises both arms in front of the gold stage curtain.',
    caption: 'A dance performance in the community hall.',
  },
  joinIn: {
    filename: 'join-in.webp',
    width: 1250,
    height: 938,
    alt: 'People dancing together, with a woman in an orange patterned dress in the foreground.',
    caption: 'Joining in on the dance floor.',
  },
  calligraphy: {
    filename: 'calligraphy.webp',
    width: 1250,
    height: 833,
    alt: 'A participant uses a brush at a table with ink, paper and painted opera masks.',
    caption: 'Brushes, ink and opera masks at the craft table.',
  },
  fashion: {
    filename: 'fashion.webp',
    width: 900,
    height: 1200,
    alt: 'Two participants walking arm in arm in white and red outfits.',
    caption: 'Taking a turn in the fashion showcase.',
  },
}

function StoryPhoto({
  photo,
  sizes,
}: {
  photo: (typeof photos)[keyof typeof photos]
  sizes: string
}) {
  return (
    <figure className={styles.photo}>
      <Image
        src={`${cultureUnboxedImages}/${photo.filename}`}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        sizes={sizes}
      />
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

export default function CultureUnboxedPage() {
  return (
    <div className={styles.story}>
      <header className={styles.header}>
        <nav aria-label="Portfolio">
          <Link href="/" className={styles.name}>Lijun Zhang</Link>
          <a href="/#archive" className={styles.back}>
            <ArrowLeft size={15} aria-hidden="true" /> Activity Archive
          </a>
        </nav>
      </header>

      <main className={styles.wrap}>
        <article>
          <header className={styles.intro}>
            <div>
              <p className={styles.kicker}><time dateTime={cultureUnboxed.date}>12 December 2026</time> · Leeds</p>
              <h1>Culture <em>Unboxed</em></h1>
              <p className={styles.subtitle}>A Community Cultural Celebration</p>
            </div>
            <div className={styles.introCopy}>
              <p>
                At Woodhouse Community Centre, neighbours came together for an afternoon of live
                music, dance, traditional dress and hands-on activities. Chinese, Nigerian and
                Indian traditions helped shape a programme open to contributions from across the community.
              </p>
              <p className={styles.credit}>
                Co-organised by Dr Ejiro Ikoko and Lijun Zhang, with community support from Oblong.
              </p>
            </div>
          </header>
          <figure className={styles.heroPhoto}>
            <Image
              src={cultureUnboxed.images[0]}
              width={1800}
              height={1013}
              alt={cultureUnboxed.imageAlt}
              sizes="(max-width: 1440px) 92vw, 1320px"
              preload
            />
            <figcaption>Inside Woodhouse Community Centre during the afternoon’s performances.</figcaption>
          </figure>

          <section className={styles.sound} aria-labelledby="sound">
            <div className={styles.prose}>
              <h2 id="sound">Hear it together</h2>
              <p>
                I played guzheng alongside pipa and erhu, and shared the stage with a morin khuur player.
                The programme made space for people to hear traditional instruments side by side and
                learn about them up close.
              </p>
            </div>
            <StoryPhoto photo={photos.ensemble} sizes="(max-width: 720px) 92vw, (max-width: 1440px) 55vw, 780px" />
          </section>

          <section className={styles.movement} aria-labelledby="movement">
            <div className={styles.prose}>
              <h2 id="movement">Move with the room</h2>
              <p>
                Dance moved between prepared performances and moments when people could step in
                themselves. Watching from a chair and getting up to try a step were both part of the afternoon.
              </p>
            </div>
            <StoryPhoto photo={photos.dance} sizes="(max-width: 520px) 72vw, (max-width: 1440px) 32vw, 450px" />
            <StoryPhoto photo={photos.joinIn} sizes="(max-width: 720px) 92vw, (max-width: 1440px) 50vw, 690px" />
          </section>

          <section className={styles.making} aria-labelledby="making">
            <div className={styles.prose}>
              <h2 id="making">Make and wear</h2>
              <p>
                Away from the performances, a brush and a sheet of paper made it easy to try
                calligraphy. Clothing brought another way to take part, with participants walking
                together in the fashion showcase.
              </p>
            </div>
            <div className={styles.makingPhotos}>
              <StoryPhoto photo={photos.calligraphy} sizes="(max-width: 520px) 92vw, (max-width: 1440px) 56vw, 760px" />
              <StoryPhoto photo={photos.fashion} sizes="(max-width: 520px) 60vw, (max-width: 1440px) 30vw, 400px" />
            </div>
          </section>

          <section className={styles.record} aria-labelledby="record">
            <div className={styles.prose}>
              <h2 id="record">The original invitation</h2>
              <p>
                Culture Unboxed was a free, resident-led celebration at Woodhouse Community Centre,
                197 Woodhouse Street, Leeds. The public programme ran from 1 to 4 pm.
              </p>
              <div className={styles.recordLinks}>
                <a href={cultureUnboxed.link}>View the original Eventbrite listing <ArrowUpRight size={16} aria-hidden="true" /></a>
                <a href={`${cultureUnboxedImages}/poster.webp`}>Open the original poster <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <figure className={styles.poster}>
              <Image
                src={`${cultureUnboxedImages}/poster.webp`}
                width={1440}
                height={1920}
                sizes="(max-width: 520px) 78vw, 350px"
                alt="Culture Unboxed event poster advertising live music, dance, fashion, henna, crafts and a Culture Corner."
              />
              <figcaption>Original event poster.</figcaption>
            </figure>
          </section>
        </article>
      </main>

      <footer className={styles.footer}>
        <a href="/#archive" className={styles.back}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to the Activity Archive
        </a>
      </footer>
    </div>
  )
}
