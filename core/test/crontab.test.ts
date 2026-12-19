import { describe, expect, it } from 'vitest'
import { readCrontab } from '../src/crontab.ts'

describe('crontab reader', () => {
  it('reads jobs, zones, notes and skips environment lines', () => {
    const { jobs, problems } = readCrontab(`SHELL=/bin/sh
MAILTO=""
# nightly
CRON_TZ=Europe/Berlin
30 2 * * *  /usr/local/bin/backup --full   # name=backup weight=5 takes=40m
@hourly /opt/sync.sh
CRON_TZ=UTC
0 0 * * * cleanup.sh
`)
    expect(problems).toEqual([])
    expect(jobs.map((j) => [j.name, j.zone, j.weight, j.takes, j.line])).toEqual([
      ['backup', 'Europe/Berlin', 5, 2400, 5],
      ['sync.sh', 'Europe/Berlin', 1, null, 6],
      ['cleanup.sh', 'UTC', 1, null, 8],
    ])
    expect(jobs[0]!.command).toBe('/usr/local/bin/backup --full')
  })

  it('reports bad schedules, zones and notes with their line', () => {
    const { problems } = readCrontab('CRON_TZ=Mars/Base\n61 * * * * x\n0 0 * * * y # takes=soon\n')
    expect(problems.map((p) => p.line)).toEqual([1, 2, 3])
  })
})

it('sets @reboot lines aside instead of refusing the crontab', () => {
  const r = readCrontab('@reboot /opt/warm.sh\n0 3 * * * /opt/job.sh\n')
  expect(r.problems).toEqual([])
  expect(r.reboots).toEqual([1])
  expect(r.jobs.map((j) => j.name)).toEqual(['job.sh'])
})
