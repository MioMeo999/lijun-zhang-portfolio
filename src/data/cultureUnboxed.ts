import type { ArchiveEngagement } from './portfolioEngagements'

export const cultureUnboxedImages = '/images/events/culture-unboxed'

export const cultureUnboxed = {
  id: 'culture-unboxed-2026',
  date: '2026-12-12',
  venue: 'Woodhouse Community Centre, Leeds',
  event: 'Culture Unboxed',
  role: 'Co-organiser · Guzheng artist',
  led: true,
  highlight: 'A free community event I co-organised',
  tags: ['community', 'performance', 'workshop'],
  images: [`${cultureUnboxedImages}/ensemble.webp`],
  imageAlt: 'Lijun Zhang playing guzheng alongside erhu and pipa players at Culture Unboxed.',
  link: 'https://www.eventbrite.com/e/culture-unboxed-a-community-cultural-celebration-tickets-2005397442735',
  linkLabel: 'View the event page',
  modalCopy: {
    subtitle: 'A community cultural celebration',
    description:
      'Dr Ejiro Ikoko and I co-organised a free afternoon at Woodhouse Community Centre with support from Oblong. Neighbours shared Chinese, Nigerian and Indian traditions through music, dance, dress and craft, and I played guzheng alongside pipa and erhu.',
  },
  storyHref: '/engagements/culture-unboxed',
} satisfies ArchiveEngagement
