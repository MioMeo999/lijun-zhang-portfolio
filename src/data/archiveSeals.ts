export type SealShape = 'relief' | 'intaglio' | 'round' | 'oval'

export type ArchiveSeal = {
  /** Two characters, read downwards. */
  sign: string
  /** What they say, shown beside the seal when the event is opened. */
  meaning: string
  shape: SealShape
}

/*
 * A seal for every event. Collectors and painters kept "leisure seals", cut with a
 * word or two that suited the moment, and pressed whichever fitted the picture.
 *
 * The seal font (see layout.tsx) is cut down to the characters used here and in
 * SectionSeal.tsx, so a new character needs a new subset.
 */
export const archiveSeals: Record<string, ArchiveSeal> = {
  'culture-unboxed-2026': { sign: '同乐', meaning: 'joy, shared', shape: 'relief' },
  'echoes-of-the-steppe-2026': { sign: '草原', meaning: 'the grasslands', shape: 'oval' },
  'discover-the-guzheng-leeds-2026': { sign: '知音', meaning: 'one who truly hears the music', shape: 'intaglio' },
  'york-new-student-welcome-2026': { sign: '迎新', meaning: 'welcoming the new', shape: 'round' },
  'manchester-mid-autumn-2026': { sign: '团圆', meaning: 'reunion, under a full moon', shape: 'round' },
  'vision-china-london-2026': { sign: '共鸣', meaning: 'resonance', shape: 'intaglio' },
  'summer-celebration-2026': { sign: '和鸣', meaning: 'sounding in harmony', shape: 'relief' },
  '19': { sign: '丝路', meaning: 'the Silk Road', shape: 'oval' },
  'dragon-boat-festival-2026': { sign: '竞渡', meaning: 'racing the boats', shape: 'intaglio' },
  'sonic-belonging-2026': { sign: '归属', meaning: 'belonging', shape: 'relief' },
  '1': { sign: '十年', meaning: 'ten years', shape: 'round' },
  '2': { sign: '新春', meaning: 'the new spring', shape: 'intaglio' },
  '3': { sign: '四海', meaning: 'the four seas: the whole world', shape: 'oval' },
  '4': { sign: '启蒙', meaning: 'a first lesson', shape: 'relief' },
  '5': { sign: '丹荔', meaning: 'red lychee', shape: 'round' },
  '6': { sign: '贺岁', meaning: 'greeting the New Year', shape: 'intaglio' },
  '7': { sign: '丝竹', meaning: 'silk and bamboo: strings and winds', shape: 'relief' },
  '8': { sign: '长乐', meaning: 'lasting joy', shape: 'round' },
  '9': { sign: '新声', meaning: 'new sounds', shape: 'oval' },
  '10': { sign: '序曲', meaning: 'a prelude', shape: 'relief' },
  '11': { sign: '夏集', meaning: 'the summer fair', shape: 'intaglio' },
  '12': { sign: '江河', meaning: 'the great rivers', shape: 'oval' },
  '13': { sign: '清音', meaning: 'a clear sound', shape: 'round' },
  '14': { sign: '灵蛇', meaning: 'the wise snake', shape: 'relief' },
  '15': { sign: '同窗', meaning: 'classmates', shape: 'intaglio' },
  '16': { sign: '桃李', meaning: 'peach and plum: a teacher’s pupils', shape: 'round' },
  '17': { sign: '龙舟', meaning: 'dragon boats', shape: 'oval' },
  '18': { sign: '龙年', meaning: 'the Year of the Dragon', shape: 'intaglio' },
}
