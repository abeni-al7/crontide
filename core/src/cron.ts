// Cron expressions as Vixie cron reads them: five fields, lists, ranges, steps, names and @macros.
// Day of month and day of week are ORed when both are restricted; that is the trap Crontide reports.

export interface Field {
  values: Set<number>
  /** The field was "*" or "*\/n" (unrestricted for the OR rule). */
  star: boolean
}

export interface Cron {
  minute: Field
  hour: Field
  dom: Field
  month: Field
  dow: Field
  source: string
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
}

const SPECS = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day of month', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12, names: MONTHS, offset: 1 },
  { name: 'day of week', min: 0, max: 7, names: DAYS, offset: 0 },
] as const

export class CronError extends Error {}

function value(token: string, spec: (typeof SPECS)[number]): number {
  const t = token.toLowerCase()
  if ('names' in spec) {
    const i = (spec.names as readonly string[]).indexOf(t)
    if (i >= 0) return i + spec.offset
  }
  if (!/^\d+$/.test(t)) throw new CronError(`"${token}" is not a valid ${spec.name}.`)
  const n = Number(t)
  if (n < spec.min || n > spec.max) throw new CronError(`${spec.name[0]!.toUpperCase()}${spec.name.slice(1)} ${n} is outside ${spec.min} to ${spec.max}.`)
  return n
}

function field(text: string, spec: (typeof SPECS)[number]): Field {
  const values = new Set<number>()
  let star = false
  for (const part of text.split(',')) {
    const [range, stepText] = part.split('/')
    if (range === undefined || range === '' || part.split('/').length > 2) throw new CronError(`"${part}" is not a valid ${spec.name}.`)
    const step = stepText === undefined ? 1 : Number(stepText)
    if (!Number.isInteger(step) || step < 1) throw new CronError(`The step in "${part}" must be a whole number of at least 1.`)
    let from: number
    let to: number
    if (range === '*') {
      ;[from, to] = [spec.min, spec.name === 'day of week' ? 6 : spec.max]
      if (text.split(',').length === 1) star = true
    } else if (range.includes('-')) {
      const [a, b] = range.split('-')
      from = value(a ?? '', spec)
      to = value(b ?? '', spec)
      if (to < from) throw new CronError(`The range "${range}" runs backwards.`)
    } else {
      from = value(range, spec)
      to = stepText === undefined ? from : spec.max
    }
    for (let v = from; v <= to; v += step) values.add(spec.name === 'day of week' && v === 7 ? 0 : v)
  }
  return { values, star }
}

export function parseCron(expr: string): Cron {
  const source = expr.trim()
  const text = MACROS[source.toLowerCase()] ?? source
  if (source.toLowerCase() === '@reboot') throw new CronError('@reboot runs at start-up, not on a schedule.')
  const parts = text.split(/\s+/)
  if (parts.length !== 5) throw new CronError(`A schedule has five fields (minute hour day-of-month month day-of-week); this has ${parts.length}.`)
  const [minute, hour, dom, month, dow] = parts.map((p, i) => field(p, SPECS[i]!)) as [Field, Field, Field, Field, Field]
  return { minute, hour, dom, month, dow, source }
}

/** Whether a calendar day matches, with Vixie cron's rule: when both day fields are restricted, either may match. */
export function dayMatches(c: Cron, dayOfMonth: number, month: number, dayOfWeek: number): boolean {
  if (!c.month.values.has(month)) return false
  const dom = c.dom.values.has(dayOfMonth)
  const dow = c.dow.values.has(dayOfWeek)
  if (c.dom.star && c.dow.star) return true
  if (c.dom.star) return dow
  if (c.dow.star) return dom
  return dom || dow
}

/** Both day fields restricted: the schedule runs on either, which people rarely mean. */
export const ored = (c: Cron): boolean => !c.dom.star && !c.dow.star

/** A day-of-month that no allowed month has (30 February, 31 April). */
export function impossible(c: Cron): boolean {
  if (!c.dow.star && !c.dom.star) return false
  if (c.dom.star) return false
  const longest: Record<number, number> = { 1: 31, 2: 29, 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31 }
  return ![...c.month.values].some((m) => [...c.dom.values].some((d) => d <= longest[m]!))
}
