import type { ArchiveEngagement } from './portfolioEngagements'

export const cultureUnboxedImages = '/images/events/culture-unboxed'

export const cultureUnboxed = {
  id: 'culture-unboxed-2026',
  date: '2026-12-12',
  venue: 'Woodhouse Community Centre, Leeds',
  event: 'Culture Unboxed',
  tags: ['community', 'performance', 'workshop'],
  images: [`${cultureUnboxedImages}/woodhouse.webp`],
  imageAlt: 'Musicians and audience seated beneath colourful bunting at Woodhouse Community Centre.',
  link: 'https://www.eventbrite.com/e/culture-unboxed-a-community-cultural-celebration-tickets-2005397442735',
  storyHref: '/engagements/culture-unboxed',
} satisfies ArchiveEngagement
