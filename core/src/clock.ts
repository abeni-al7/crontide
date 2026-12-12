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

/** Every instant at which the zone's clock shows this wall time: zero, one or two. */
export function instants(w: Wall, zone: string): number[] {
  const naive = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute)
  // The offsets in force a day either side cover any transition near this wall time.
  const offsets = new Set([offsetAt(naive - 86_400_000, zone), offsetAt(naive, zone), offsetAt(naive + 86_400_000, zone)])
  const out: number[] = []
  for (const off of offsets) {
    const t = naive - off * 60_000
    const back = wallAt(t, zone)
    if (back.year === w.year && back.month === w.month && back.day === w.day && back.hour === w.hour && back.minute === w.minute && !out.includes(t)) out.push(t)
  }
  return out.sort((a, b) => a - b)
}
