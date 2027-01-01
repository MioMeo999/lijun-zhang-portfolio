/*
 * A guzheng with the middle left as paper: its two ends, twenty-one strings and
 * the bridges that lift them. What tells it from its cousins, the koto and the
 * gayageum, is the tail: the bone nut there runs in a long S, so that the bass
 * strings are given more length than the treble, and each string is pinned behind it.
 *
 * Everything is drawn in one parallel projection. For a point `x` along the
 * strings, `y` towards the player and `z` above the paper, the drawing is at
 * (x - .62y, 96 + .5y - .86z). The pictures in assets/ (bridge, tail, head) were
 * rendered in that projection from the same measurements as the strings below.
 */
export const STRING_COUNT = 21

export type Point = readonly [number, number]

/* Measurements, in units of the wide stage. The strings lie 19 apart. */
const DEPTH = 380
const LEAN = .62 * DEPTH
const NUT = 6
const PIN = 25
const TAIL = { x: 0, y: 20, width: 300, height: 316 }
const HEAD = { x: 1180, y: 20, width: 260, height: 316 }

const crown = (t: number) => 27 + 11 * (1 - (2 * t - 1) ** 2)
/** The S of the tail: where its edge crosses string `t`, and how steeply. */
const tailEdge = (t: number) => 100 + 335 * t * t * (3 - 2 * t)
const tailSlope = (t: number) => Math.hypot(1, (335 * 6 * t * (1 - t)) / DEPTH)
const HEAD_EDGE = 1475

type Layout = {
  width: number
  height: number
  /** Size of the drawing against the wide stage. */
  scale: number
  /** Where the tail's and the head's own origins fall. Without a head the strings run off the page. */
  tail: Point
  head?: Point
  /** How large the bridges are drawn, where they would crowd one another. */
  bridges?: number
  /** Where the first and last bridges stand. */
  from: number
  to: number
}

const LAYOUTS = {
  wide: { width: 1440, height: 336, scale: 1, tail: [0, 0], head: [0, 0], from: 300, to: 1058 },
  medium: { width: 900, height: 290, scale: .853, tail: [-25, 4], head: [-328, 4], from: 206, to: 616 },
  narrow: { width: 390, height: 214, scale: .63, tail: [-40, 0], bridges: .88, from: 104, to: 356 },
} satisfies Record<string, Layout>

export type StageSize = keyof typeof LAYOUTS

/** The rendered bridge: its frame, in millimetres around the middle of its foot. */
const SPRITE = { x: -72, y: -66, width: 108, height: 96 }
/** Bridges are cut in order of size: the bass is carried a little higher than the treble. */
const bridgeSize = (t: number) => .96 - .14 * t
/** Stage units to a millimetre: 21 strings are 300 mm across. */
const MM = 1.26

const round = (value: number) => Math.round(value * 100) / 100
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const write = (points: Point[]) => points.map((point) => point.map(round).join(' ')).join('L')

export type Stage = ReturnType<typeof makeStage>

function makeStage({ width, height, scale, tail, head, bridges = 1, from, to }: Layout) {
  const place = (origin: Point, x: number, t: number, z: number): Point => [
    origin[0] + scale * (x - LEAN * t),
    origin[1] + scale * (96 + (DEPTH / 2) * t - .86 * z),
  ]

  const strings = Array.from({ length: STRING_COUNT }, (_, index) => {
    const t = index / (STRING_COUNT - 1)
    const slope = tailSlope(t)
    // The gaps close a little towards the treble, as they do on the instrument.
    const foot: Point = [mix(from, to, t * (1.12 - .12 * t)), tail[1] + scale * (96 + (DEPTH / 2) * t)]
    const start = place(tail, tailEdge(t) - NUT * slope, t, crown(t) + 9)
    const size = bridgeSize(t) * bridges
    return {
      foot,
      /** Its bridge, against the one that was drawn. */
      size: round(size),
      pin: place(tail, tailEdge(t) - PIN * slope, t, crown(t) - 2),
      start,
      top: [foot[0], foot[1] - 58 * .86 * MM * scale * size] as Point,
      end: head ? place(head, HEAD_EDGE + NUT, t, crown(t) + 9) : [width, start[1]] as Point,
      farPin: head && place(head, HEAD_EDGE + PIN, t, crown(t) - 2),
    }
  })

  /** How far down the drawing string `index` lies at `x`. */
  const heightAt = (index: number, x: number) => {
    const { start, top, end } = strings[index]
    const [a, b] = x < top[0] ? [start, top] : [top, end]
    return mix(a[1], b[1], Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))))
  }

  const frame = (origin: Point, { x, y, ...size }: typeof TAIL) => ({
    x: round(origin[0] + x * scale),
    y: round(origin[1] + y * scale),
    width: round(size.width * scale),
    height: round(size.height * scale),
  })
  const mm = MM * scale

  return {
    width,
    height,
    strings,
    heightAt,
    tail: frame(tail, TAIL),
    head: head && frame(head, HEAD),
    /** The silk wound round each string between its pin and the nut. */
    windings: strings.map(({ pin, start }) => `M${write([pin, start])}`).join(''),
    sprite: {
      x: round(SPRITE.x * mm),
      y: round(SPRITE.y * mm),
      width: round(SPRITE.width * mm),
      height: round(SPRITE.height * mm),
    },
    /** The two ways a wave runs from where a string was touched: to the bridge, and to the head. */
    waves: (index: number, x: number) => {
      const { top, end } = strings[index]
      const from: Point = [x, heightAt(index, x)]
      return [`M${write([from, top])}`, `M${write([from, end])}`]
    },
    /**
     * A string's path. Plucked, the length that sounds, from the bridge to the
     * head, bows by `offset` where it was touched (`bend`, 0 to 1 along it).
     */
    path: (index: number, offset = 0, bend = .5) => {
      const { pin, start, top, end, farPin } = strings[index]
      const bow: Point = [mix(top[0], end[0], bend), mix(top[1], end[1], bend) + offset * 2]
      return `M${write([pin, start, top])}Q${write([bow]).replace('L', ' ')} ${write([end])}${farPin ? `L${write([farPin])}` : ''}`
    },
  }
}

export const STAGES: Record<StageSize, Stage> = {
  wide: makeStage(LAYOUTS.wide),
  medium: makeStage(LAYOUTS.medium),
  narrow: makeStage(LAYOUTS.narrow),
}

/** The A strings are green, one in every octave: the 18th, 13th, 8th and 3rd. */
export const isOctave = (index: number) => index % 5 === 3
