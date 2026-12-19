// Wall-clock times in a named time zone, using the runtime's own zone database (Intl).
// A wall time can map to no instant (clocks went forward over it) or to two (clocks went back over it).

const formatters = new Map<string, Intl.DateTimeFormat>()

function formatter(zone: string): Intl.DateTimeFormat {
  let f = formatters.get(zone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    formatters.set(zone, f)
  }
  return f
}

export function validZone(zone: string): boolean {
  try {
    formatter(zone)
    return true
  } catch {
    return false
  }
}

export interface Wall {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export function wallAt(t: number, zone: string): Wall {
  const p = Object.fromEntries(formatter(zone).formatToParts(new Date(t)).map((x) => [x.type, Number(x.value)]))
  return { year: p.year!, month: p.month!, day: p.day!, hour: p.hour! % 24, minute: p.minute! }
}

/** Offset of the zone from UTC at an instant, in minutes. */
export function offsetAt(t: number, zone: string): number {
  const w = wallAt(t, zone)
  return Math.round((Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute) - Math.floor(t / 60_000) * 60_000) / 60_000)
}

export interface Transition {
  /** The first instant with the new offset. */
  at: number
  /** Offsets from UTC in minutes, before and after. */
  before: number
  after: number
}

const DAY = 86_400_000
const tables = new Map<string, { start: number; transitions: Transition[] }>()

/** Every offset change in a zone around a year. Asking Intl is slow, so this is found once per zone and year. */
export function transitions(zone: string, year: number): Transition[] {
  return table(zone, year).transitions
}

function table(zone: string, year: number) {
  const key = `${zone} ${year}`
  let t = tables.get(key)
  if (t) return t
  t = { start: 0, transitions: [] }
  const from = Date.UTC(year, 0, 1) - 2 * DAY
  const to = Date.UTC(year + 1, 0, 1) + 2 * DAY
  let before = offsetAt(from, zone)
  t.start = before
  for (let d = from; d < to; d += DAY) {
    const after = offsetAt(d + DAY, zone)
    if (after === before) continue
    let [lo, hi] = [d, d + DAY]
    while (hi - lo > 60_000) {
      const mid = lo + Math.floor((hi - lo) / 120_000) * 60_000
      if (offsetAt(mid, zone) === before) lo = mid
      else hi = mid
    }
    t.transitions.push({ at: hi, before, after })
    before = after
  }
  tables.set(key, t)
  return t
}

/** Every instant at which the zone's clock shows this wall time: zero, one or two. */
export function instants(w: Wall, zone: string): number[] {
  const naive = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute)
  const { start, transitions: ts } = table(zone, w.year)
  const out: number[] = []
  // Each stretch between changes has one offset; the wall time happens in a stretch when its instant falls inside.
  for (let i = 0; i <= ts.length; i++) {
    const t = naive - (i ? ts[i - 1]!.after : start) * 60_000
    if ((i === 0 || t >= ts[i - 1]!.at) && (i === ts.length || t < ts[i]!.at)) out.push(t)
  }
  return out
}
