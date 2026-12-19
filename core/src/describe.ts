// A schedule in plain words, for people who do not read cron fluently: "at 02:30 every day".

import type { Cron } from './cron.ts'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const pad = (n: number) => String(n).padStart(2, '0')
const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b)

function list(items: string[], word = 'and'): string {
  return items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} ${word} ${items.at(-1)}`
}

/** Runs of three or more neighbours become "1 to 7"; the rest are listed. */
function ranges(values: number[], name: (n: number) => string): string {
  const out: string[] = []
  for (let i = 0; i < values.length; ) {
    let j = i
    while (values[j + 1] === values[j]! + 1) j++
    if (j - i >= 2) out.push(`${name(values[i]!)} to ${name(values[j]!)}`)
    else for (let k = i; k <= j; k++) out.push(name(values[k]!))
    i = j + 1
  }
  return list(out)
}

/** The even step through a whole field starting at 0, or null: 0,10,20,30,40,50 is 10. */
function step(values: number[], size: number): number | null {
  const s = values.length > 1 ? values[1]! : size
  return values[0] === 0 && size % s === 0 && values.length === size / s && values.every((v, i) => v === i * s) ? s : null
}

function time(c: Cron): string {
  const minutes = sorted(c.minute.values)
  const hours = sorted(c.hour.values)
  const everyMinutes = step(minutes, 60)
  if (hours.length === 24) {
    if (minutes.length === 1) return minutes[0] === 0 ? 'every hour' : `every hour at :${pad(minutes[0]!)}`
    if (everyMinutes) return everyMinutes === 1 ? 'every minute' : `every ${everyMinutes} minutes`
    return `every hour at ${ranges(minutes, (m) => `:${pad(m)}`)}`
  }
  if (hours.length * minutes.length <= 4) return `at ${list(hours.flatMap((h) => minutes.map((m) => `${pad(h)}:${pad(m)}`)))}`
  const everyHours = step(hours, 24)
  if (everyHours && minutes.length === 1) return `every ${everyHours} hours at :${pad(minutes[0]!)}`
  const when = everyMinutes && minutes.length > 1 ? (everyMinutes === 1 ? 'every minute' : `every ${everyMinutes} minutes`) : `at ${ranges(minutes, (m) => `:${pad(m)}`)}`
  return `${when} in the hours ${ranges(hours, (h) => pad(h))}`
}

function days(c: Cron): string {
  const dom = `day${c.dom.values.size > 1 ? 's' : ''} ${ranges(sorted(c.dom.values), String)} of the month`
  const week = sorted(c.dow.values)
  const named = ranges(week, (d) => DAY_NAMES[d]!)
  const dow = named.includes(' to ') ? named : `on ${named}`
  const allDom = c.dom.values.size === 31
  const allDow = week.length === 7
  if (c.dom.star && c.dow.star) return allDom && allDow ? 'every day' : allDow ? `on ${dom}` : dow
  if (c.dom.star) return allDow ? 'every day' : dow
  if (c.dow.star) return allDom ? 'every day' : `on ${dom}`
  return `on ${dom}, and on every ${list(week.map((d) => DAY_NAMES[d]!))}`
}

export function describe(c: Cron): string {
  const often = c.hour.values.size === 24
  const day = days(c)
  const months = c.month.values.size === 12 ? '' : ` in ${ranges(sorted(c.month.values), (m) => MONTH_NAMES[m - 1]!)}`
  return `${time(c)}${often && day === 'every day' ? '' : `${/^[A-Z]/.test(day) ? ',' : ''} ${day}`}${months}`
}
