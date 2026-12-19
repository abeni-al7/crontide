// Runs, peaks and findings for one crontab over one year.

import { readCrontab, type Job, type Problem } from './crontab.ts'
import { findings, peaks, type Finding, type Peak } from './findings.ts'
import { yearOfRuns, type Runs } from './runs.ts'

export type Verdict = 'empty' | 'misses' | 'clash' | 'clean'

export interface Report {
  year: number
  jobs: Job[]
  runs: Runs[]
  peaks: Peak[]
  findings: Finding[]
  problems: Problem[]
  /** Lines with @reboot, which have no schedule to check. */
  reboots: number[]
  verdict: Verdict
}

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'Paste a crontab', line: 'Jobs with their schedules, CRON_TZ lines for zones, or open an example.' },
  misses: { title: 'Some runs will not happen when you expect', line: 'A job is skipped or doubled on a clock change, or runs on days it was not meant to.' },
  clash: { title: 'The schedule runs, with crowded minutes', line: 'Jobs start together or overlap themselves.' },
  clean: { title: 'Every job runs once, when you expect', line: 'No clock change touches a run, and no minute is crowded.' },
}

/** Runs kept across all jobs. Ten every-minute jobs fit; past that a browser tab would stall. */
export const TOTAL_RUNS = 6_000_000

export function analyze(text: string, year: number): Report {
  const { jobs, problems, reboots } = readCrontab(text)
  if (problems.length || !jobs.length) return { year, reboots, jobs, runs: [], peaks: [], findings: [], problems, verdict: 'empty' }
  const runs: Runs[] = []
  let total = 0
  for (const j of jobs) {
    const r = yearOfRuns(j.cron, j.zone, year)
    total += r.at.length
    if (total > TOTAL_RUNS)
      return { year, reboots, jobs, runs: [], peaks: [], findings: [], problems: [{ line: j.line, message: `These jobs run more than ${TOTAL_RUNS / 1e6} million times a year together. Check the every-minute jobs separately.` }], verdict: 'empty' }
    runs.push(r)
  }
  const crowds = peaks(jobs, runs)
  const fs = findings(jobs, runs, crowds)
  const verdict: Verdict = fs.some((f) => f.level === 'misses') ? 'misses' : fs.some((f) => f.level === 'clash') ? 'clash' : 'clean'
  return { year, reboots, jobs, runs, peaks: crowds, findings: fs, problems, verdict }
}
