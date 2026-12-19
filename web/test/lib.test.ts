import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze } from '@crontide/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { findingsFor, nights, startYear, stripLayout, yearDays } from '../src/lib/view.ts'

const server = analyze(EXAMPLES[0]!.text, 2027)
const backup = server.jobs[0]!

describe('the year strip', () => {
  it('marks the skipped and doubled days of the Berlin backup', () => {
    const days = yearDays(backup, server.runs[0]!, 2027)
    expect(days).toHaveLength(365)
    expect(days.flatMap((k, i) => (k === 'run' ? [] : [[k, new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)]]))).toEqual([
      ['skipped', '2027-03-28'],
      ['doubled', '2027-10-31'],
    ])
  })

  it('tells days that match both day fields from days that match one', () => {
    const k = server.jobs.findIndex((j) => j.name === 'first-monday-report')
    const days = yearDays(server.jobs[k]!, server.runs[k]!, 2027)
    expect(days.filter((d) => d === 'run')).toHaveLength(12)
    expect(days.filter((d) => d !== 'none')).toHaveLength(server.runs[k]!.days)
  })

  it('wraps to more rows on narrow screens and covers the year', () => {
    for (const [width, rows] of [[760, 1], [600, 2], [300, 4]] as const) {
      const l = stripLayout(width, 2028)
      expect(l.rows).toHaveLength(rows)
      expect(l.rows.at(-1)!.to).toBe(366)
      expect(Math.max(...l.rows.map((r) => r.to - r.from)) * l.scale).toBeLessThanOrEqual(width)
    }
  })
})

describe('the night of a clock change', () => {
  const [spring, autumn] = nights(backup, server.runs[0]!, 2027)

  it('jumps the local clock over 02:00 in spring', () => {
    expect(spring!.hours.map((h) => h.label)).toEqual(['23:00', '00:00', '01:00', '03:00', '04:00', '05:00', '06:00'])
    expect(spring!.skipped).toEqual(['02:30'])
    expect(spring!.marks).toEqual([])
  })

  it('shows 02:30 twice in autumn', () => {
    expect(autumn!.marks.map((m) => [m.label, m.kind])).toEqual([['02:30', 'doubled'], ['02:30', 'doubled']])
  })
})

it('links a job to its own findings and to the crowds it is in', () => {
  expect(findingsFor(backup, server).map((n) => server.findings[n - 1]!.id)).toEqual(['skipped', 'doubled'])
  const orders = server.jobs.find((j) => j.name === 'export-orders.sh')!
  expect(findingsFor(orders, server).map((n) => server.findings[n - 1]!.id)).toEqual(['peak'])
})

it('opens on next year once little of this one is left', () => {
  expect(startYear(new Date('2026-12-19'))).toBe(2027)
  expect(startYear(new Date('2027-03-01'))).toBe(2027)
})

describe('explain', () => {
  it('sends names and schedules, never commands', () => {
    const p = buildPrompt(server)
    expect(p).toContain('backup: 30 2 * * *')
    expect(p).not.toContain('/usr/local/bin')
    expect(p).not.toContain('--full')
  })

  it('separates real citations from invented ones', () => {
    expect(citations('[F2] and F99', server.findings.length)).toEqual({ known: [2], unknown: [99] })
  })
})

it('draws a day with several runs apart from a day with one', () => {
  const sync = server.jobs.findIndex((j) => j.name === 'sync-inventory.sh')
  expect(new Set(yearDays(server.jobs[sync]!, server.runs[sync]!, 2027))).toEqual(new Set(['many']))
})
