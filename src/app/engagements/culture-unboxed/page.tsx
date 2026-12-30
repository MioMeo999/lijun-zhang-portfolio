import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { archiveSeals } from '@/data/archiveSeals'
import { cultureUnboxed, cultureUnboxedImages } from '@/data/cultureUnboxed'
import { EventSeal, SurnameSeal } from '../../SectionSeal'
import { OpeningGallery } from './OpeningGallery'
import styles from './story.module.css'

const title = 'Culture Unboxed: A Community Cultural Celebration'
const description =
  'Lijun Zhang and Dr Ejiro Ikoko co-organised an afternoon of music, dance, dress and craft at Woodhouse Community Centre in Leeds.'

// A square portrait, so link previews show a face rather than the whole hall.
const shareImage = `${cultureUnboxedImages}/host.webp`
const shareImageAlt = 'Lijun Zhang speaking into a microphone at Culture Unboxed.'

export const metadata: Metadata = {
  title: `${title} | Lijun Zhang`,
  description,
  alternates: { canonical: cultureUnboxed.storyHref },
  openGraph: {
    title,
    description,
    url: cultureUnboxed.storyHref,
    type: 'article',
    images: [{ url: shareImage, width: 1080, height: 1080, alt: shareImageAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [shareImage],
  },
}

const photos = {
  ensemble: {
    filename: 'ensemble.webp',
    width: 1440,
    height: 1080,
    alt: 'Lijun Zhang playing the guzheng between the erhu and pipa players.',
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
      <div data-wash={photo.height > photo.width ? 'tall' : 'slim'}>
        <Image
          src={`${cultureUnboxedImages}/${photo.filename}`}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          sizes={sizes}
        />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

export default function CultureUnboxedPage() {
  return (
    <div className={styles.story}>
      <header className={styles.header}>
        <nav aria-label="Portfolio">
          <Link href="/" className={styles.name}><SurnameSeal /> Lijun Zhang</Link>
          <a href="/#archive" className={styles.back}>
            <ArrowLeft size={15} aria-hidden="true" /> Activity Archive
          </a>
        </nav>
      </header>

      <main className={styles.wrap}>
        <article>
          <div className={styles.intro}>
            <header>
              <p className={styles.kicker}><EventSeal id={cultureUnboxed.id} /> <time dateTime={cultureUnboxed.date}>12 December 2026</time> · Leeds</p>
              <h1>Culture <em>Unboxed</em></h1>
              <p className={styles.subtitle}>A Community Cultural Celebration</p>
            </header>
            <OpeningGallery />
            <div className={styles.introCopy}>
              <p>
                Dr Ejiro Ikoko and I co-organised Culture Unboxed at Woodhouse Community Centre.
                Neighbours shared Chinese, Nigerian and Indian traditions through music, dance,
                dress and craft. People could take a seat for a performance, step into a dance
                or try their hand at calligraphy.
              </p>
              <p className={styles.credit}>
                A resident-led celebration with community support from Oblong.
              </p>
            </div>
          </div>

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
                Some people stayed in their seats to watch the dancers. Others got up to try
                the steps themselves, and the space in front of the chairs became a dance floor.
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
              <div className={styles.imprint}>
                <EventSeal id={cultureUnboxed.id} />
                <span>The seal reads <em>“{archiveSeals[cultureUnboxed.id].meaning}”</em></span>
              </div>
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
