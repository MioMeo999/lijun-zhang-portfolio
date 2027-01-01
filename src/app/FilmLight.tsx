import light from './filmLight.json'
import styles from './FilmLight.module.css'

/**
 * The colours of a film, thrown softly on whatever is behind it: a tiny picture painted
 * beforehand by scripts/film-light.mjs, so there is nothing for the browser to blur.
 */
export function FilmLight({ film, on }: { film: string | undefined; on: boolean }) {
  const picture = (light as Record<string, string>)[film ?? '']
  return picture
    ? <span className={styles.light} style={{ backgroundImage: `url("${picture}")` }} data-on={on ? '' : undefined} />
    : null
}
