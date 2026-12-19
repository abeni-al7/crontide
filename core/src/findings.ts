// What a year of runs means: each finding names the job, the line, the dates and a fix.

import { impossible, ored } from './cron.ts'
import type { Job } from './crontab.ts'
import type { Runs } from './runs.ts'

export type Level = 'misses' | 'clash' | 'note'

export interface Finding {
  id: 'skipped' | 'doubled' | 'or-trap' | 'never' | 'peak' | 'overlap'
  level: Level
  title: string
  detail: string
  fix: string
  line: number
  /** Every line it concerns, when more than one. */
  lines?: number[]
}

export interface Peak {
  /** Minute of the day in UTC, 0..1439. */
  minute: number
  /** The jobs on the worst day, and their combined weight. */
  jobs: Job[]
  weight: number
  /** Days of the year with that worst weight. */
  worstDays: number
  /** Days of the year on which this minute is a crowd at all. */
  crowdedDays: number
}

export const PEAK_WEIGHT = 5
/** A crowd is at least this many jobs: one heavy job beside a light one is not. */
export const PEAK_JOBS = 3

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

const span = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${+(s / 3600).toFixed(1)} h`)

const MINUTE = 60_000

/** Minutes of the UTC day where jobs start together on the same day, with their combined weight at the worst. */
export function peaks(jobs: Job[], runs: Runs[]): Peak[] {
  const busy = runs.filter((r) => r.at.length)
  if (busy.length < 2) return []
  const base = Math.min(...busy.map((r) => r.at[0]!))
  const size = (Math.max(...busy.map((r) => r.at.at(-1)!)) - base) / MINUTE + 1
  const count = new Uint16Array(size)
  const weight = new Float64Array(size)
  runs.forEach((r, k) => {
    for (const t of r.at) {
      const i = (t - base) / MINUTE
      count[i]!++
      weight[i]! += jobs[k]!.weight
    }
  })
  const worst = new Map<number, number>()
  const worstDays = new Map<number, number>()
  const crowdedDays = new Map<number, number>()
  const add = (m: Map<number, number>, k: number) => m.set(k, (m.get(k) ?? 0) + 1)
  for (let i = 0; i < size; i++) {
    if (count[i]! < 2) continue
    const minute = (base / MINUTE + i) % 1440
    const prev = worst.get(minute)
    if (prev === undefined || weight[i]! > weight[prev]!) {
      worst.set(minute, i)
      worstDays.set(minute, 1)
    } else if (weight[i] === weight[prev]) add(worstDays, minute)
    if (count[i]! >= PEAK_JOBS && weight[i]! >= PEAK_WEIGHT) add(crowdedDays, minute)
  }
  return [...worst]
    .map(([minute, i]) => ({ minute, jobs: jobs.filter((_, k) => includes(runs[k]!.at, base + i * MINUTE)), weight: weight[i]!, worstDays: worstDays.get(minute)!, crowdedDays: crowdedDays.get(minute) ?? 0 }))
    .sort((a, b) => b.weight - a.weight || a.minute - b.minute)
}

/** Binary search: a year of runs is sorted and can hold half a million entries. */
function includes(at: number[], t: number): boolean {
  let [lo, hi] = [0, at.length - 1]
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (at[mid] === t) return true
    if (at[mid]! < t) lo = mid + 1
    else hi = mid - 1
  }
  return false
}

/** Findings show the strongest few crowds; the rest are in the report. */
export const isCrowd = (p: Peak) => p.jobs.length >= PEAK_JOBS && p.weight >= PEAK_WEIGHT

const dayCount = (n: number) => (n === 1 ? '1 day' : `${n} days`)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2027-03-28 02:30" as "28 Mar 2027 02:30". */
export function longDate(wall: string): string {
  const [date, time] = wall.split(' ')
  const [y, m, d] = date!.split('-').map(Number)
  return `${d} ${MONTHS[m! - 1]} ${y}${time ? ` ${time}` : ''}`
}

/** A job that runs every few minutes inside the changing hour has many such times; name a few. */
function walls(gaps: { wall: string }[]): string {
  const named = gaps.slice(0, 3).map((g) => `\`${longDate(g.wall)}\``).join(', ')
  return gaps.length > 3 ? `${named} and ${gaps.length - 3} more` : named
}

export function findings(jobs: Job[], runs: Runs[], crowds: Peak[] = peaks(jobs, runs)): Finding[] {
  const out: Finding[] = []
  jobs.forEach((job, k) => {
    const r = runs[k]!
    const skipped = r.gaps.filter((g) => g.kind === 'skipped')
    const doubled = r.gaps.filter((g) => g.kind === 'doubled')
    if (impossible(job.cron))
      out.push({ id: 'never', level: 'misses', title: `${job.name} never runs`, detail: `No allowed month has day ${[...job.cron.dom.values].join(', ')}.`, fix: 'Check the day of month and the month fields.', line: job.line })
    if (skipped.length)
      out.push({
        id: 'skipped',
        level: 'misses',
        title: `${job.name} is skipped when clocks go forward in ${job.zone}`,
        detail: `${walls(skipped)} ${skipped.length > 1 ? 'do' : 'does'} not exist on the clock. Cron implementations differ: Vixie and cronie run it right after the change, Kubernetes CronJob and most libraries skip it.`,
        fix: 'Move it out of the hour that changes, or schedule it in UTC.',
        line: job.line,
      })
    if (doubled.length)
      out.push({
        id: 'doubled',
        level: 'misses',
        title: `${job.name} can run twice when clocks go back in ${job.zone}`,
        detail: `${walls(doubled)} ${doubled.length > 1 ? 'happen' : 'happens'} twice. Some schedulers run the job both times, which is a problem for anything that is not safe to repeat.`,
        fix: 'Move it out of the hour that changes, schedule it in UTC, or make the job safe to run twice.',
        line: job.line,
      })
    if (ored(job.cron))
      out.push({
        id: 'or-trap',
        level: 'misses',
        title: `${job.name} runs when either day field matches, not both`,
        detail: `With day of month and day of week both set, cron runs on any day that matches either one: ${r.days} days a year here.`,
        fix: 'Keep one day field and check the other inside the job, for example `[ "$(date +%d)" -le 7 ]` for the first week.',
        line: job.line,
      })
    if (job.takes !== null && r.at.length > 1) {
      let gap = Infinity
      for (let i = 1; i < r.at.length; i++) gap = Math.min(gap, (r.at[i]! - r.at[i - 1]!) / 1000)
      if (job.takes > gap)
        out.push({
          id: 'overlap',
          level: 'clash',
          title: `${job.name} takes longer than the gap to its next run`,
          detail: `It takes about ${span(job.takes)}, and the shortest gap between runs is ${span(gap)}, so runs pile up unless something stops the second one.`,
          fix: 'Run it less often, or guard it with a lock (`flock -n`) so a run starts only when the last one finished.',
          line: job.line,
        })
    }
  })
  for (const p of crowds.filter(isCrowd).slice(0, 5))
    out.push({
      id: 'peak',
      level: 'clash',
      title: `${p.jobs.length} jobs start together at ${hhmm(p.minute)} UTC`,
      detail: `${p.jobs.map((j) => j.name).join(', ')} start in the same minute on ${dayCount(p.worstDays)}, with a combined weight of ${p.weight}.${p.crowdedDays > p.worstDays ? ` A smaller crowd forms there on ${dayCount(p.crowdedDays - p.worstDays)} more.` : ''}`,
      fix: `Spread them out: move the lighter ones a few minutes later.`,
      line: p.jobs[0]!.line,
      lines: p.jobs.map((j) => j.line),
    })
  return out
}
