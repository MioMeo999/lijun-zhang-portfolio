import { getImageProps } from 'next/image'
import type { ArchiveEngagement } from '@/data/portfolioEngagements'

export const formatEngagementDate = (date: string) => {
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year.slice(2)}`
}

// Keeps "·" and "×" with the word before them, so no line starts on a separator.
export const keepSeparators = (text: string) => text.replace(/ ([·×]) /g, '\u00a0$1 ')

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

export const kindsOf = (item: Filed) => archiveKinds.filter((kind) => kind.holds(item))

// Almost every event has a performance in it, so a card takes the colour of
// whatever else it was first.
export const mainKind = (item: Filed): ArchiveKind =>
  item.led ? 'led' : item.tags.includes('workshop') ? 'workshop' : item.tags.includes('community') ? 'community' : 'performance'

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
export const MEMOIR_MODAL_SIZES = '(max-width: 800px) 92vw, 56vw'

// The dialog's photo is a larger, differently-sized variant than the card's
// thumbnail, so without a head start it is still downloading while the dialog
// fades in. Requesting it as the pointer arrives lets the browser serve it from
// cache; the same srcset the dialog's <img> will use makes the request match.
const preloadedMemoirImages = new Map<string, HTMLImageElement>()

export function preloadMemoirImage(src: string) {
  if (preloadedMemoirImages.has(src)) return

  const { props } = getImageProps({ src, alt: '', fill: true, sizes: MEMOIR_MODAL_SIZES })
  const image = new window.Image()
  if (props.srcSet) image.srcset = props.srcSet
  image.sizes = MEMOIR_MODAL_SIZES
  image.src = props.src
  preloadedMemoirImages.set(src, image)
}
