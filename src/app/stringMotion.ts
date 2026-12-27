// How a plucked string moves, shared by the portrait and the archive's instrument.
const SETTLE_MS = 420
const WOBBLE_MS = 74

/** `reach` is how far the string still swings, `offset` where in that swing it is. */
export function stringAt(ageMs: number, swing: number) {
  const age = Math.max(0, ageMs)
  const reach = swing * Math.exp(-age / SETTLE_MS)
  return { reach, offset: reach * Math.cos((age / WOBBLE_MS) * Math.PI * 2) }
}
