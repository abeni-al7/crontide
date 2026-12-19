// What the list of lights draws: a year of days per job, and the night of each clock change.

import { dayMatches, ored, transitions, type Finding, type Job, type Report, type Runs } from '@crontide/core'

const DAY = 86_400_000
const HOUR = 3_600_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** none: no run. run: runs once. many: runs several times. either: matched only one of two day fields. skipped, doubled: touched by a clock change. */
export type DayKind = 'none' | 'run' | 'many' | 'either' | 'skipped' | 'doubled'

/** One entry per calendar day of the year, in the job's own zone. */
export function yearDays(job: Job, runs: Runs, year: number): DayKind[] {
  const gaps = new Map(runs.gaps.map((g) => [g.wall.slice(0, 10), g.kind]))
  const both = ored(job.cron)
  const usual: DayKind = job.cron.hour.values.size * job.cron.minute.values.size > 1 ? 'many' : 'run'
  const out: DayKind[] = []
  for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += DAY) {
    const d = new Date(t)
    const gap = gaps.get(d.toISOString().slice(0, 10))
    const [dom, dow] = [d.getUTCDate(), d.getUTCDay()]
    if (gap) out.push(gap)
    else if (!dayMatches(job.cron, dom, d.getUTCMonth() + 1, dow)) out.push('none')
    else out.push(both && !(job.cron.dom.values.has(dom) && job.cron.dow.values.has(dow)) ? 'either' : usual)
  }
  return out
}

export interface StripRow {
  /** Days since 1 January. */
  from: number
  to: number
  months: { label: string; day: number }[]
}

/** Every job's strip uses the same whole-pixel scale, so narrow screens get more rows, not thinner days. */
export function stripLayout(width: number, year: number): { scale: number; rows: StripRow[] } {
  const starts = Array.from({ length: 13 }, (_, m) => Math.round((Date.UTC(year, m, 1) - Date.UTC(year, 0, 1)) / DAY))
  const per = width >= 732 ? 12 : width >= 368 ? 6 : 3
  const rows: StripRow[] = []
  for (let m = 0; m < 12; m += per)
    rows.push({ from: starts[m]!, to: starts[m + per]!, months: MONTHS.slice(m, m + per).map((label, i) => ({ label, day: starts[m + i]! })) })
  return { scale: Math.max(2, Math.floor(width / Math.max(...rows.map((r) => r.to - r.from)))), rows }
}

export interface Night {
  date: string
  forward: boolean
  /** How far the clock moves, in minutes. */
  shift: number
  at: number
  from: number
  to: number
  hours: { t: number; label: string }[]
  marks: { t: number; kind: 'run' | 'doubled'; label: string }[]
  /** Wall times that the clock jumps over. */
  skipped: string[]
}

const clock = (t: number, offset: number) => new Date(t + offset * 60_000).toISOString().slice(11, 16)

/** The six hours around each clock change that touches a run, on an axis of real time. */
export function nights(job: Job, runs: Runs, year: number): Night[] {
  return transitions(job.zone, year).flatMap((x) => {
    const near = runs.gaps.filter((g) => Math.abs(Date.parse(`${g.wall.replace(' ', 'T')}Z`) - x.before * 60_000 - x.at) < 6 * HOUR)
    if (!near.length) return []
    const offset = (t: number) => (t < x.at ? x.before : x.after)
    const [from, to] = [x.at - 3 * HOUR, x.at + 3 * HOUR]
    const twice = new Set(near.flatMap((g) => g.at))
    return [
      {
        date: near[0]!.wall.slice(0, 10),
        forward: x.after > x.before,
        shift: Math.abs(x.after - x.before),
        at: x.at,
        from,
        to,
        hours: Array.from({ length: 7 }, (_, i) => from + i * HOUR).map((t) => ({ t, label: clock(t, offset(t)) })),
        marks: runs.at.filter((t) => t >= from && t <= to).map((t) => ({ t, kind: twice.has(t) ? ('doubled' as const) : ('run' as const), label: clock(t, offset(t)) })),
        skipped: near.filter((g) => g.kind === 'skipped').map((g) => g.wall.slice(11)),
      },
    ]
  })
}

export const count = (n: number) => n.toLocaleString('en-US')

/** Finding numbers (from 1) that concern a job, shared crowds included. */
export function findingsFor(job: Job, report: Report): number[] {
  return report.findings.flatMap((f, i) => ((f.lines ?? [f.line]).includes(job.line) ? [i + 1] : []))
}

export function grade(f: Finding): string {
  if (f.level === 'misses') return 'Not as expected'
  return f.id === 'overlap' ? 'Overlaps' : 'Crowded'
}

/** The year to open with: this one, or the next when little of this one is left. */
export function startYear(now: Date): number {
  return now.getUTCFullYear() + (now.getUTCMonth() >= 9 ? 1 : 0)
}

/** Scrolls below the sticky header, and without animation for readers who ask for less motion. */
export function scrollToElement(el: Element | null | undefined, block: ScrollLogicalPosition): void {
  el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block })
}
