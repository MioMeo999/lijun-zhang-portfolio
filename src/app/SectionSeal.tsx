import { archiveSeals } from '@/data/archiveSeals'
import styles from './SectionSeal.module.css'

/*
 * Chinese appears on the site only where it would on a real object: as a seal or
 * as an inscription. A section's seal says in Chinese what the label beside it
 * says in English, so it needs no gloss.
 *
 *   策划 selected work: planning and curating      研究 research
 *   纪事 archive: a record of events               报道 press
 *   听筝 videos: "Listening to the Zheng", the title of a Tang poem by Li Duan
 *   雅集 contact: a gathering for music, poetry and good company
 *
 * Every event in the archive has a seal of its own as well (archiveSeals.ts). The
 * seal font (see layout.tsx) holds only the characters used; a new one needs a
 * new subset.
 */

/** A section's two-character seal, cut in relief: red characters inside a red border. */
export function Seal({ sign }: { sign: string }) {
  return <span className={styles.seal} lang="zh-Hans" aria-hidden="true">{sign}</span>
}

/** The seal of one event in the archive. Its size follows the font size. */
export function EventSeal({ id, className = '' }: { id: string; className?: string }) {
  const seal = archiveSeals[id]
  if (!seal) return null
  return (
    <span className={`${styles.event} ${className}`} data-shape={seal.shape} lang="zh-Hans" aria-hidden="true">
      {seal.sign}
    </span>
  )
}

/** The surname alone, for the header. */
export function SurnameSeal({ className = '' }: { className?: string }) {
  return <span className={`${styles.surname} ${className}`} lang="zh-Hans" aria-hidden="true">张</span>
}

/** 张黎钧印, "seal of Zhang Lijun", read down the right column and then the left. */
export function NameSeal({ className = '' }: { className?: string }) {
  return <span className={`${styles.nameSeal} ${className}`} lang="zh-Hans" aria-hidden="true">张黎钧印</span>
}

/** Opens a section: its seal and its name. */
export function SectionSeal({
  sign,
  label,
  className = '',
  reveal = true,
}: {
  sign: string
  label: string
  className?: string
  reveal?: boolean
}) {
  return (
    <div className={`${styles.marker} ${className}`} data-reveal={reveal ? 'marker' : undefined}>
      <Seal sign={sign} />
      <p>{label}</p>
    </div>
  )
}
