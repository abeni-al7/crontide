// A crontab as people paste it: environment lines, comments, and jobs. CRON_TZ= sets the zone for the jobs
// below it (cronie and others support it). A trailing comment can describe the job for Crontide:
//   30 2 * * *  /usr/local/bin/backup   # name=backup weight=5 takes=40m

import { validZone } from './clock.ts'
import { CronError, parseCron, type Cron } from './cron.ts'

export interface Job {
  name: string
  cron: Cron
  zone: string
  command: string
  /** How heavy the job is on shared resources; peaks add these up. Default 1. */
  weight: number
  /** Expected run time in seconds, when given. */
  takes: number | null
  line: number
}

export interface Problem {
  line: number
  message: string
}

export interface Crontab {
  jobs: Job[]
  problems: Problem[]
  /** Lines with @reboot: valid, but they run at start-up and have no year to check. */
  reboots: number[]
}

export const INPUT_LIMIT = 100_000
export const JOB_LIMIT = 200

function duration(v: string): number | null {
  const m = v.match(/^(\d+)(s|m|h)$/)
  return m ? Number(m[1]) * { s: 1, m: 60, h: 3600 }[m[2] as 's' | 'm' | 'h'] : null
}

export function readCrontab(text: string, defaultZone = 'UTC'): Crontab {
  const jobs: Job[] = []
  const problems: Problem[] = []
  const reboots: number[] = []
  if (text.length > INPUT_LIMIT) return { jobs, reboots, problems: [{ line: 1, message: `The crontab is over ${INPUT_LIMIT / 1000} KB.` }] }
  let zone = defaultZone
  let full = false
  text.replace(/\r/g, '').split('\n').forEach((raw, i) => {
    const line = i + 1
    const trimmed = raw.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const env = trimmed.match(/^(CRON_TZ|TZ)\s*=\s*"?([^"\s]+)"?$/)
    if (env) {
      if (validZone(env[2]!)) zone = env[2]!
      else problems.push({ line, message: `${env[2]} is not a time zone this browser knows.` })
      return
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed)) return
    if (/^@reboot\s/i.test(trimmed)) {
      reboots.push(line)
      return
    }
    if (jobs.length >= JOB_LIMIT) {
      if (!full) problems.push({ line, message: `A crontab can hold up to ${JOB_LIMIT} jobs here; split it to check the rest.` })
      full = true
      return
    }
    const [body, note = ''] = splitNote(trimmed)
    const fields = body.split(/\s+/)
    const scheduleLength = fields[0]!.startsWith('@') ? 1 : 5
    const schedule = fields.slice(0, scheduleLength).join(' ')
    const command = fields.slice(scheduleLength).join(' ')
    try {
      const cron = parseCron(schedule)
      const meta = Object.fromEntries([...note.matchAll(/(\w+)=(\S+)/g)].map((m) => [m[1], m[2]]))
      const weight = meta.weight === undefined ? 1 : Number(meta.weight)
      const takes = meta.takes === undefined ? null : duration(meta.takes)
      if (!Number.isFinite(weight) || weight < 0 || weight > 1000) problems.push({ line, message: 'weight takes a number from 0 to 1000.' })
      if (meta.takes !== undefined && takes === null) problems.push({ line, message: 'takes takes a duration like 90s, 40m or 2h.' })
      jobs.push({ name: meta.name ?? (command.split(/\s+/)[0]?.split('/').pop() || `job ${jobs.length + 1}`), cron, zone, command, weight: Number.isFinite(weight) ? weight : 1, takes, line })
    } catch (e) {
      if (e instanceof CronError) problems.push({ line, message: e.message })
      else throw e
    }
  })
  return { jobs, problems, reboots }
}

/** Split "schedule command # note" at the last unquoted " #". */
function splitNote(line: string): [string, string?] {
  const at = line.search(/\s#[^#]*$/)
  return at < 0 ? [line] : [line.slice(0, at).trim(), line.slice(at + 2).trim()]
}
