import type { ArchiveEngagement } from './portfolioEngagements'

export const cultureUnboxedImages = '/images/events/culture-unboxed'

export const cultureUnboxed = {
  id: 'culture-unboxed-2026',
  date: '2026-12-12',
  venue: 'Woodhouse Community Centre, Leeds',
  event: 'Culture Unboxed',
  role: 'Co-organiser · Guzheng artist',
  tags: ['community', 'performance', 'workshop'],
  images: [`${cultureUnboxedImages}/ensemble.webp`],
  imageAlt: 'Lijun Zhang playing guzheng alongside erhu and pipa players at Culture Unboxed.',
  link: 'https://www.eventbrite.com/e/culture-unboxed-a-community-cultural-celebration-tickets-2005397442735',
  storyHref: '/engagements/culture-unboxed',
} satisfies ArchiveEngagement
