import { getImageProps } from 'next/image'
import { archiveSeals } from '@/data/archiveSeals'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'

export const formatEngagementDate = (date: string) => {
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year.slice(2)}`
}

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const formatLongDate = (date: string) => longDate.format(new Date(date))

// Keeps "·" and "×" with the word before them, so no line starts on a separator,
// and "Mid-Autumn" in one piece.
export const keepSeparators = (text: string) =>
  text.replace(/ ([·×]) /g, '\u00a0$1 ').replace(/(\w)-(\w)/g, '$1\u2060-\u2060$2')

// What I did at an event, shown on its card and in its dialog. Entries without a
// stated role are ones I performed in (each description says so), so the archive
// always answers "what was your part?" rather than falling back to event-type tags.
export const engagementRole = (engagement: { role?: string }) =>
  engagement.role ?? 'Guzheng artist'

type Filed = Pick<ArchiveEngagement, 'led' | 'tags'>

// The four kinds of work the archive can be sorted by. Each has a pigment (see
// [data-kind] in globals.css) and a string on the archive's instrument.
export const archiveKinds = [
  { id: 'led', name: 'Led & organised', holds: (item: Filed) => Boolean(item.led) },
  { id: 'performance', name: 'Performance', holds: (item: Filed) => item.tags.includes('performance') },
  { id: 'workshop', name: 'Workshops', holds: (item: Filed) => item.tags.includes('workshop') },
  { id: 'community', name: 'Community', holds: (item: Filed) => item.tags.includes('community') },
] as const

export type ArchiveKind = (typeof archiveKinds)[number]['id']

// Almost every event has a performance in it, so a card takes the colour of
// whatever else it was first.
export const mainKind = (item: Filed): ArchiveKind =>
  item.led ? 'led' : item.tags.includes('workshop') ? 'workshop' : item.tags.includes('community') ? 'community' : 'performance'

/** The silk an event's scroll is mounted on. */
export const silkOf = ({ id }: { id: string }) => archiveSeals[id]?.silk ?? 'straw'

export const describeEngagement = (tags: string[]) => {
  const hasWorkshop = tags.includes('workshop')
  const hasPerformance = tags.includes('performance')
  const hasCommunity = tags.includes('community')

  if (hasWorkshop && hasPerformance && hasCommunity) {
    return 'Performance, participation and community exchange brought together in one shared cultural programme.'
  }

  if (hasWorkshop && hasPerformance) {
    return 'A participatory encounter moving between live performance, demonstration and shared learning.'
  }

  if (hasPerformance && hasCommunity) {
    return 'A live musical gathering shaped around celebration, cultural connection and a shared audience.'
  }

  if (hasWorkshop && hasCommunity) {
    return 'An open learning space connecting traditional music with conversation, participation and community.'
  }

  if (hasWorkshop) {
    return 'A hands-on session exploring sound, tradition and the social possibilities of making music together.'
  }

  return 'A live guzheng performance presented as part of an evolving, research-led artistic practice.'
}

/** The opening sentence of an event's description, for places that only introduce it. */
export const openingSentence = (text: string) => text.match(/^.+?[a-z\d’)]\.(?= [A-Z]|$)/)?.[0] ?? text

// Where to hold a photograph when a frame crops it.
const photoPositions: Record<string, string> = {
  'dragon-boat-festival-2026': 'center 44%',
  'summer-celebration-2026': 'center 46%',
  'sonic-belonging-2026': 'center 70%',
  'manchester-mid-autumn-2026': '36% center',
  'york-new-student-welcome-2026': '43% center',
  '19': 'center 30%',
  '6': 'center 42%',
  '7': 'center 40%',
  '8': 'center 42%',
  '9': 'center 30%',
  '12': 'center 44%',
  '13': 'center 28%',
}
export const photoPosition = ({ id }: { id: string }) => photoPositions[id] ?? 'center'

// Width over height, for the frame an uncropped photograph is mounted in. Most are 4:3.
const photoRatios: Record<string, number> = {
  'echoes-of-the-steppe-2026': 3 / 4,
  'discover-the-guzheng-leeds-2026': 3 / 4,
  'york-new-student-welcome-2026': 3 / 2,
  'manchester-mid-autumn-2026': 16 / 9,
  'vision-china-london-2026': 962 / 532,
  'sonic-belonging-2026': 3 / 4,
  '19': 3 / 4,
  '2': 3 / 2,
  '3': 3 / 2,
  '6': 3 / 2,
  '7': 3 / 4,
  '9': 3 / 4,
  '10': 3 / 2,
  '11': 3 / 2,
  '13': 2 / 3,
  '15': 3 / 4,
  '16': 3 / 2,
  '18': 1536 / 991,
}
export const photoRatio = ({ id }: { id: string }) => photoRatios[id] ?? 4 / 3

export const wideArchiveImages = new Set([
  '/images/timeline/manchester-mid-autumn-2026.jpg',
  '/images/timeline/vision-china-london-2026.jpg',
  '/images/timeline/lihua-school-awards-2024.jpg',
  '/images/timeline/wu-fest-teaser-2025.jpg',
  '/images/timeline/york-spring-gala-2026.jpg',
  '/images/timeline/lccs-summer-fair-2025.jpg',
  '/images/timeline/leeds-chinese-new-year-2026.jpg',
  '/images/timeline/lubs-global-impact-day-2026.jpeg',
  '/images/timeline/dragon-new-year-2024-leeds.jpg',
])

// The sizes the dialog's photo is rendered with. Kept here so the preload below
// asks for exactly the file the dialog will use.
export const MEMOIR_MODAL_SIZES = '(max-width: 800px) 84vw, (max-width: 1400px) 39vw, 560px'

// A photograph asked for as the pointer arrives is in the cache by the time it is
// shown. The same srcset and sizes the <img> will use make the request match.
const preloaded = new Set<string>()

export function preloadMemoirImage(src: string) {
  const sizes = MEMOIR_MODAL_SIZES
  const key = `${src} ${window.innerWidth} ${window.devicePixelRatio}`
  if (preloaded.has(key)) return

  const { props } = getImageProps({ src, alt: '', fill: true, sizes })
  const image = new window.Image()
  image.fetchPriority = 'low'
  image.onerror = () => preloaded.delete(key)
  image.sizes = sizes
  if (props.srcSet) image.srcset = props.srcSet
  image.src = props.src
  preloaded.add(key)
}
