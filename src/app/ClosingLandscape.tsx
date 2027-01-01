import Image from 'next/image'
import moon from './assets/moon.webp'
import far from './assets/range-far.webp'
import near from './assets/range-near.webp'
import styles from './ClosingLandscape.module.css'

/** The line they fly in, from the furthest: [x, y, size, whether the wings are down]. */
const GEESE = [
  [1236, 236, .74, 0],
  [1188, 262, .78, 1],
  [1132, 279, .82, 0],
  [1086, 307, .87, 1],
  [1030, 326, .92, 0],
  [986, 360, .98, 1],
  [926, 384, 1.04, 0],
  [884, 424, 1.1, 1],
  [822, 452, 1.17, 1],
  [782, 498, 1.24, 0],
  [716, 532, 1.32, 1],
  [676, 584, 1.4, 0],
  [604, 622, 1.5, 0],
  [566, 682, 1.6, 1],
] as const

/*
 * One goose in three strokes: the body with its neck stretched out, the wing beyond it
 * and the wing on this side. Both positions of a wing have the same number of points,
 * so one can be drawn into the other (see ClosingLandscape.module.css).
 */
const BODY = 'M-19 2.4C-17 .9-15.6 .6-14.4 1.1C-11 .8-8.5-.6-5.5-1C-1-1.7 5-1.2 14 2.2C9 3 2 4.2-3.5 2.9C-7 2-10.5 2-14.4 2.3C-16 2.6-17 2.7-19 2.4Z'
const FAR_WING = ['M-5-.7C-6-5.5-5-10-3-13.2C-1-16 1-17.6 3.6-19C3.4-14.5 2.6-10.5 1.6-7C1-4.5 .4-2.5 0-.6Z', 'M-5-.2C-6-2-5.6-4.5-4-6.5C-2.4-8.2-.4-9.2 2-9.8C1.6-7.6 1-5.6 .2-3.8C-.2-2.4-.4-1.2-.4-.4Z']
const NEAR_WING = ['M-4.5-.6C-4-6-.5-10.5 3-13C7-15.8 11-17.5 15.5-18.2C13.5-14 11-10.5 8.5-7.5C7-5 6-2.5 5 .3Z', 'M-4.5 .8C-3 4.5 .5 7.5 4 9.5C8 11.8 12 12.8 16.5 12.6C14 10 11.5 7.6 9 5.6C7.5 4 6.2 2.2 5 .6Z']

/**
 * The page closes on "Wild Geese Descending on the Sandbank", one of the Eight Views
 * painters have returned to since the Song, and the name of an old piece for strings.
 * The moon is not painted: it is bare paper, set off by the clouds washed in round it.
 * The geese come down past it towards hills in azurite and malachite, in the slanting
 * line of a guzheng's bridges, which are named after them. All of it moves only as
 * the page is scrolled, by CSS alone.
 */
export function ClosingLandscape() {
  return (
    <div className={styles.landscape} aria-hidden="true">
      <div className={styles.sky}>
        <Image src={moon} alt="" sizes="(max-width: 800px) 440px, 80vw" />
        <svg viewBox="0 0 1500 1100">
          {GEESE.map(([x, y, size, down]) => (
            <g
              key={x}
              className={styles.goose}
              data-down={down ? '' : undefined}
              transform={`translate(${x} ${y}) rotate(-13) scale(${size})`}
              opacity={.42 + (size - .74) * .5}
            >
              <path className={styles.farWing} d={FAR_WING[down]} opacity=".6" />
              <path d={BODY} />
              <path className={styles.nearWing} d={NEAR_WING[down]} />
            </g>
          ))}
        </svg>
      </div>
      <Image className={styles.far} src={far} alt="" sizes="(max-width: 800px) 640px, 100vw" />
      <Image className={styles.near} src={near} alt="" sizes="(max-width: 800px) 640px, 100vw" />
    </div>
  )
}
