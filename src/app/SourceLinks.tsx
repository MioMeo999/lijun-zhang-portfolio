import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import styles from './SourceLinks.module.css'

export type SourceLink = {
  /** What the destination is, e.g. "Festival announcement". */
  kind: string
  /** Who or what it belongs to, e.g. "City of Languages". */
  name: string
  href: string
}

/** A row of destinations: what each is, and whose. */
export function SourceLinks({ label, links }: { label: string; links: SourceLink[] }) {
  return (
    <ul className={styles.group} aria-label={label}>
      {links.map((link) => {
        const Icon = link.href.startsWith('mailto:') ? Mail : link.href.startsWith('/') ? ArrowRight : ArrowUpRight
        return (
          <li key={link.href}>
            <a href={link.href}>
              <small>{link.kind}</small>
              <span>{link.name}</span>
              <Icon size={15} aria-hidden="true" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
