import { describe, expect, it } from 'vitest'
import { EXAMPLES } from '../src/examples.ts'
import { analyze, verdictLine } from '../src/report.ts'

const [server, fixed, zones] = EXAMPLES.map((e) => analyze(e.text, 2027))

describe('the verdict sentence', () => {
  it('names the jobs and dates', () => {
    expect(verdictLine(server!)).toBe('backup is skipped on 28 Mar 2027 and can run twice on 31 Oct 2027; first-monday-report runs on 124 days.')
    expect(verdictLine(zones!)).toBe('rotate-nyc is skipped on 14 Mar 2027.')
    expect(fixed!.verdict).toBe('clean')
  })
})

describe('how often a crowd forms', () => {
  it('counts the worst days apart from the smaller crowd on other days', () => {
    const p = server!.peaks[0]!
    expect([p.weight, p.worstDays, p.crowdedDays]).toEqual([6, 124, 365])
  })

  it('finds the three digests together only in winter', () => {
    const p = zones!.peaks[0]!
    expect(p.jobs).toHaveLength(3)
    expect(p.worstDays).toBe(91)
  })
})
