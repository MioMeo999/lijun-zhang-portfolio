import styles from './SectionSeal.module.css'

/*
 * The brush font holds only these characters:
 * 作问忆听闻聚 (sections) 张黎钧印 (name seal) 古筝 (portrait)
 * 一弦一柱思华年 (archive) 研 (grant)
 */

/** One character, cut like a seal. Decorative: its meaning is always written beside it. */
export function Seal({ sign, className = '' }: { sign: string; className?: string }) {
  return <span className={`${styles.seal} ${className}`} lang="zh-Hans" aria-hidden="true">{sign}</span>
}

/** 张黎钧印, "seal of Zhang Lijun", read down the right column and then the left. */
export function NameSeal({ className = '' }: { className?: string }) {
  return <span className={`${styles.nameSeal} ${className}`} lang="zh-Hans" aria-hidden="true">张黎钧印</span>
}

/** How the seal's character is said, and what it means. */
export function Gloss({ reading, meaning }: { reading: string; meaning: string }) {
  return (
    <small className={styles.gloss}>
      <i lang="zh-Latn-pinyin">{reading}</i>, {meaning}
    </small>
  )
}

/** Opens a section: a seal, the section's name, and what the character says. */
export function SectionSeal({
  sign,
  reading,
  meaning,
  label,
  className = '',
  reveal = true,
}: {
  sign: string
  reading: string
  meaning: string
  label: string
  className?: string
  reveal?: boolean
}) {
  return (
    <div className={`${styles.marker} ${className}`} data-reveal={reveal ? 'marker' : undefined}>
      <Seal sign={sign} />
      <p>
        {label}
        <Gloss reading={reading} meaning={meaning} />
      </p>
    </div>
  )
}
