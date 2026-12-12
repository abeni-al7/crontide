import { describe, expect, it } from 'vitest'
import { analyze } from '../src/report.ts'

const TAB = `CRON_TZ=Europe/Berlin
30 2 * * *   /usr/local/bin/backup   # name=backup weight=5 takes=40m
CRON_TZ=UTC
0 0 * * *    export.sh               # weight=2
0 0 * * *    cleanup.sh              # weight=2
0 0 1-7 * 1  report.sh
*/10 * * * * sync.sh                 # takes=15m
`

describe('findings', () => {
  const r = analyze(TAB, 2027)

  it('flags the clock-change backup, the OR trap, the overlap and the midnight peak', () => {
    expect(r.verdict).toBe('misses')
    expect(r.findings.map((f) => [f.id, f.line])).toEqual([
      ['skipped', 2],
      ['doubled', 2],
      ['or-trap', 6],
      ['overlap', 7],
      ['peak', 4],
    ])
  })

  it('adds up weights at the crowded minute', () => {
    const top = r.peaks[0]!
    expect(top.minute).toBe(0)
    expect(top.jobs.map((j) => j.name).sort()).toEqual(['cleanup.sh', 'export.sh', 'report.sh', 'sync.sh'])
    expect(top.weight).toBe(6)
  })

  it('is clean for spread-out UTC jobs', () => {
    expect(analyze('0 1 * * * a\n20 1 * * * b\n', 2027).verdict).toBe('clean')
  })
})
