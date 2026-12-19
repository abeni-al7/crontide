import { describe, expect, it } from 'vitest'
import { parseCron } from '../src/cron.ts'
import { yearOfRuns } from '../src/runs.ts'

describe('a year of runs', () => {
  it('finds the 02:30 backup skipped in March and doubled in October in Berlin', () => {
    const r = yearOfRuns(parseCron('30 2 * * *'), 'Europe/Berlin', 2027)
    expect(r.gaps.map((g) => [g.wall, g.kind])).toEqual([
      ['2027-03-28 02:30', 'skipped'],
      ['2027-10-31 02:30', 'doubled'],
    ])
    // 365 days, one skipped, one doubled.
    expect(r.at).toHaveLength(365)
  })

  it('has no gaps in UTC', () => {
    const r = yearOfRuns(parseCron('30 2 * * *'), 'UTC', 2027)
    expect(r.gaps).toEqual([])
    expect(r.at).toHaveLength(365)
  })

  it('counts the days the OR rule lets through', () => {
    // Days 1-7 of each month (84) plus Mondays on other days.
    const r = yearOfRuns(parseCron('0 9 1-7 * 1'), 'UTC', 2027)
    expect(r.days).toBeGreaterThan(84 + 12 * 3 - 1)
    expect(r.days).toBeLessThan(84 + 12 * 4 + 1)
  })

  it('handles the US transition at 02:00 local', () => {
    const r = yearOfRuns(parseCron('0,30 2 * * *'), 'America/New_York', 2027)
    expect(r.gaps.filter((g) => g.kind === 'skipped').map((g) => g.wall)).toEqual(['2027-03-14 02:00', '2027-03-14 02:30'])
    expect(r.gaps.filter((g) => g.kind === 'doubled')).toEqual([])
  })
})

describe('clock changes and frequent jobs', () => {
  it('does not call an hourly job skipped or doubled: its rhythm carries on', () => {
    const r = yearOfRuns(parseCron('*/10 * * * *'), 'Europe/Berlin', 2027)
    expect(r.gaps).toEqual([])
    expect(r.at.length).toBe(365 * 144)
    expect(r.at.every((t, i) => i === 0 || t - r.at[i - 1]! === 600_000)).toBe(true)
  })

  it('lays out an every-minute year quickly', () => {
    const start = performance.now()
    expect(yearOfRuns(parseCron('* * * * *'), 'America/New_York', 2027).at.length).toBe(525_600)
    expect(performance.now() - start).toBeLessThan(3000)
  })
})
