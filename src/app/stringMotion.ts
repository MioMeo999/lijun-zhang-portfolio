// How a plucked string moves, shared by the portrait and the archive's instrument.
const SETTLE_MS = 420
const WOBBLE_MS = 74

/** `reach` is how far the string still swings, `offset` where in that swing it is. */
export function stringAt(ageMs: number, swing: number, settleMs = SETTLE_MS, wobbleMs = WOBBLE_MS) {
  const age = Math.max(0, ageMs)
  const reach = swing * Math.exp(-age / settleMs)
  return { reach, offset: reach * Math.cos((age / wobbleMs) * Math.PI * 2) }
}
