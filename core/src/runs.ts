// A year of runs for one schedule in one zone, with the wall times that the clock skips or shows twice.

import { instants } from './clock.ts'
import { dayMatches, type Cron } from './cron.ts'

export interface Gap {
  /** Local date and time as written in the schedule, "2027-03-28 02:30". */
  wall: string
  kind: 'skipped' | 'doubled'
  /** The instants it maps to: none when skipped, two when doubled. */
  at: number[]
}

export interface Runs {
  /** Every instant the schedule fires, sorted, including both runs of a doubled wall time. */
  at: number[]
  gaps: Gap[]
  /** Calendar days in the year that match, for the OR trap. */
  days: number
  /** True when the year was cut at the cap; counts are lower bounds. */
  capped: boolean
}

export const RUN_CAP = 600_000

const pad = (n: number) => String(n).padStart(2, '0')

export function yearOfRuns(c: Cron, zone: string, year: number): Runs {
  const at: number[] = []
  const gaps: Gap[] = []
  let days = 0
  let capped = false
  const hours = [...c.hour.values].sort((a, b) => a - b)
  const minutes = [...c.minute.values].sort((a, b) => a - b)
  // A job that runs every hour keeps its rhythm through a clock change: no run is lost or repeated.
  const everyHour = hours.length === 24
  for (let d = Date.UTC(year, 0, 1); d < Date.UTC(year + 1, 0, 1); d += 86_400_000) {
    const date = new Date(d)
    const [month, day, dow] = [date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCDay()]
    if (!dayMatches(c, day, month, dow)) continue
    days++
    for (const hour of hours)
      for (const minute of minutes) {
        const hits = instants({ year, month, day, hour, minute }, zone)
        if (hits.length !== 1 && !everyHour) gaps.push({ wall: `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:${pad(minute)}`, kind: hits.length ? 'doubled' : 'skipped', at: hits })
        at.push(...hits)
        if (at.length >= RUN_CAP) {
          capped = true
          return { at: ascending(at), gaps, days, capped }
        }
      }
  }
  return { at: ascending(at), gaps, days, capped }
}

/** Runs come out in order except around a doubled hour, so most years need no sort. */
function ascending(at: number[]): number[] {
  return at.some((t, i) => i > 0 && t < at[i - 1]!) ? at.sort((a, b) => a - b) : at
}
