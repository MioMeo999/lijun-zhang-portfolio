// Paints the light each film throws: run it again after adding a film to portfolioMedia.ts.
//   npm run dev   (or start), then   node scripts/film-light.mjs http://127.0.0.1:3000
// It writes a tiny blurred picture per film, for the glow round the stage and the player
// (src/app/filmLight.json), and the film's reflection in water (public/images/videos/water).
// Both used to be blurs and masks worked out by the browser on every frame.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const site = process.argv[2] ?? 'http://127.0.0.1:3000'
const source = await readFile('src/data/portfolioMedia.ts', 'utf8')
const films = [...source.slice(source.indexOf('performanceVideos')).matchAll(/youtubeId: '([^']+)'(?:(?!youtubeId)[\s\S])*?\n {2}\}/g)]
  .map(([entry, id]) => ({ id, url: entry.match(/thumbnailUrl: '([^']+)'/)?.[1] ?? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` }))

const smooth = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t) }
const light = {}
await mkdir('public/images/videos/water', { recursive: true })

await Promise.all(films.map(async ({ id, url }) => {
  const answer = await fetch(`${site}/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`)
  if (!answer.ok) throw new Error(`${id}: ${answer.status}`)
  const still = await sharp(Buffer.from(await answer.arrayBuffer())).resize(640, 360, { fit: 'cover' }).toBuffer()

  // The glow: the film's colours, already blurred and already fading to nothing.
  const w = 72, h = 48
  const small = await sharp(still).resize(48, 27).modulate({ saturation: 1.25 })
    .extend({ top: 10, bottom: 11, left: 12, right: 12, extendWith: 'copy' }).blur(4).raw().toBuffer()
  const glow = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = Math.max(0, Math.abs(x - 35.5) - 19) / 16.5, dy = Math.max(0, Math.abs(y - 23.5) - 9) / 14.5
    small.copy(glow, i * 4, i * 3, i * 3 + 3)
    glow[i * 4 + 3] = 255 * (1 - smooth(0, 1, Math.hypot(dx, dy)))
  }
  light[id] = `data:image/webp;base64,${(await sharp(glow, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 60, alphaQuality: 80 }).toBuffer()).toString('base64')}`

  // The water: the film upside down, drawn sideways by ripples that widen with distance.
  const W = 560, H = 236
  const flipped = await sharp(still).flip().resize(W, 315).blur(1.6).removeAlpha().raw().toBuffer()
  const water = Buffer.alloc(W * H * 4)
  for (let y = 0; y < H; y++) {
    const far = y / H, phase = 46 * Math.log(1 + far * 3.4)
    for (let x = 0; x < W; x++) {
      const swell = Math.sin(phase * 1.9 + Math.sin(x * .011 + y * .05) * 1.7)
      const sway = (swell * 5 + Math.sin(phase * 3.7 + x * .02) * 2.4) * (.35 + far * 2.2)
      const sx = Math.min(W - 1, Math.max(0, Math.round(x + sway))), sy = Math.min(314, Math.max(0, Math.round(y + swell * far * 5)))
      const from = (sy * W + sx) * 3, to = (y * W + x) * 4
      for (let k = 0; k < 3; k++) water[to + k] = flipped[from + k]
      const sides = smooth(0, .2, x / W) * smooth(0, .2, 1 - x / W)
      const ripple = .5 + .5 * Math.sin(phase * 3.1 + Math.sin(x * .017 - y * .07) * 1.5)
      water[to + 3] = 255 * .44 * sides * (1 - smooth(.1, 1, far)) * (1 - ripple * (.25 + far * .6))
    }
  }
  await sharp(water, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 52, alphaQuality: 62 }).toFile(`public/images/videos/water/${id}.webp`)
}))

await writeFile('src/app/filmLight.json', `${JSON.stringify(Object.fromEntries(films.map(({ id }) => [id, light[id]])), null, 2)}\n`)
console.log(films.length, 'films')
