export type PerformanceVideo = {
  id: string
  title: string
  youtubeId: string
  thumbnailUrl?: string
  /** YouTube refuses to play this one on other sites, so its card opens YouTube. */
  youtubeOnly?: boolean
  /** Where and with whom, when that adds something the title doesn't say. */
  note?: string
  category: 'Solo' | 'Ensemble' | 'Cross-Cultural' | 'Shorts'
  featured: boolean
}

export const performanceVideos: PerformanceVideo[] = [
  {
    id: '1',
    title: 'Dance of Yi People',
    youtubeId: 'y6bHlgyxbIA',
    category: 'Solo',
    featured: true,
  },
  {
    id: '11',
    title: 'Swan · Morin khuur and band',
    youtubeId: 'xBoeoVMUxXw',
    note: 'Live at Echoes of the Steppe, with morin khuur, piano, guitar and cajón',
    category: 'Ensemble',
    featured: true,
  },
  {
    id: '3',
    title: 'Bai Suzhen at the Foot of Mount Qingcheng',
    youtubeId: 'RfXDqO6S0Lo',
    category: 'Solo',
    featured: true,
  },
  {
    id: '12',
    title: 'Auld Lang Syne · Guzheng and kora',
    youtubeId: 'PtH5jvfYk6c',
    category: 'Cross-Cultural',
    featured: true,
  },
  {
    id: '4',
    title: 'Ensemble of Folk Chinese Instruments',
    youtubeId: 'r_z4RZtPSLE',
    category: 'Ensemble',
    featured: true,
  },
  {
    id: '2',
    title: 'Guzheng and Indian dance improvisation',
    note: 'LUBS Summer Celebration',
    youtubeId: '1du3kbAu-MU',
    category: 'Cross-Cultural',
    featured: true,
  },
  {
    id: '9',
    title: 'Chinese and Western Musical Instruments Ensemble · Super Mario',
    youtubeId: '6UwP1YRYhyk',
    youtubeOnly: true,
    category: 'Ensemble',
    featured: false,
  },
  {
    id: '5',
    title: 'Liuyang River · Guzheng and piano',
    youtubeId: 'FyOBZPbyq5s',
    thumbnailUrl: '/images/videos/liuyang-river.jpg',
    category: 'Solo',
    featured: false,
  },
  {
    id: '6',
    title: 'Guzheng by Candlelight in a Leeds Church',
    youtubeId: '4UZzD0JfEwE',
    category: 'Solo',
    featured: false,
  },
  {
    id: '7',
    title: 'The Moon Represents My Heart · Guzheng and band',
    youtubeId: 'L9H6VtqMlek',
    category: 'Shorts',
    featured: false,
  },
  {
    id: '8',
    title: 'Horse Racing · Erhu and guzheng',
    youtubeId: 'qnjTbQZmFGM',
    category: 'Shorts',
    featured: false,
  },
  {
    id: '10',
    title: 'Guzheng with Chinese R&B, live',
    youtubeId: 'MHH75MJX_ng',
    thumbnailUrl: 'https://i.ytimg.com/vi/MHH75MJX_ng/hqdefault.jpg',
    category: 'Cross-Cultural',
    featured: false,
  },
]

export type PressItem = {
  id: 'china-daily' | '1' | '2' | '3'
  name: string
  logoUrl: string
  logoWidth?: number
  image: { src: string; alt: string; width: number; height: number }
  videoUrl?: string
  link?: string
  linkLabel?: string
}

export const pressItems: PressItem[] = [
  {
    id: 'china-daily',
    name: 'China Daily',
    logoUrl: '/images/press/china-daily-wordmark.png',
    logoWidth: 197,
    image: {
      src: '/images/timeline/vision-china-london-2026.jpg',
      alt: 'Guzheng, erhu and violin performers on stage at Vision China in London, beneath the event screen and China Daily signage.',
      width: 962,
      height: 532,
    },
    linkLabel: 'Watch the live coverage',
    link: 'https://x.com/ChinaDaily/status/2100918603499618368',
  },
  {
    id: '1',
    name: 'CCTV',
    logoUrl: '/images/press/cctv-mark.png',
    logoWidth: 132,
    image: {
      src: '/images/press/cctv-screenshot.png',
      alt: 'A still from the CCTV-1 evening news: Lijun Zhang, in red traditional dress, plays the guzheng beneath rows of lanterns.',
      width: 1080,
      height: 607,
    },
    videoUrl: '/videos/cctv-coverage.mp4',
  },
  {
    id: '2',
    name: 'People’s Daily',
    logoUrl: '/images/press/people-daily-mark.png',
    logoWidth: 146,
    image: {
      src: '/images/press/people-daily-screenshot.png',
      alt: 'Page 8 of the People’s Daily Overseas Edition, 21 August 2025.',
      width: 1001,
      height: 1335,
    },
    linkLabel: 'Read the report (in Chinese)',
    link: 'https://paper.people.com.cn/rmrbhwb/pc/content/202508/21/content_30098228.html',
  },
  {
    id: '3',
    name: 'CGTN',
    logoUrl: '/images/press/cgtn-mark.png',
    logoWidth: 142,
    image: {
      src: '/images/press/cgtn-screenshot.png',
      alt: 'A still from CGTN’s The World Today: Lijun Zhang, in red, plays the guzheng in Manchester’s Chinatown.',
      width: 2024,
      height: 1138,
    },
    videoUrl: '/videos/cgtn-mid-autumn-clip.mp4',
    linkLabel: 'Read the CGTN report',
    link: 'https://newseu.cgtn.com/news/2025-10-06/Manchester-s-Mid-Autumn-festival-celebrates-China-UK-friendship-1HedEuOxHbi/p.html',
  },
]

/** Reports on events in the archive, from outlets without a page of their own in the press section. */
export const furtherCoverage = [
  {
    outlet: 'Xinhua',
    event: 'Manchester Mid-Autumn Festival, 2026',
    link: 'https://www.news.cn/20260921/ea47ac3f95a4486594e93a1cf4ae8449/c.html',
  },
  {
    outlet: 'CCTV News',
    event: 'Manchester Mid-Autumn Festival, 2026',
    link: 'https://tv.cctv.com/2026/09/25/VIDEX5ALfncoardo4YFy58Kw260925.shtml',
  },
  {
    outlet: 'CHISA',
    event: 'York New Student Welcome, 2026',
    link: 'http://www.chisa.edu.cn/exclusive/202610/t20261008_2111527816.html',
  },
  {
    outlet: 'South Leeds Life',
    event: 'Lychee Red’s Year of the Horse celebration, 2026',
    link: 'https://southleedslife.com/lychee-red-welcome-the-year-of-the-horse/',
  },
  {
    outlet: 'Oushinet',
    event: 'Lihua Education Chinese School awards, 2024',
    link: 'https://www.oushinet.com/static/content/qj/qjnews/2024-07-12/1261358645863555807.html',
  },
]
