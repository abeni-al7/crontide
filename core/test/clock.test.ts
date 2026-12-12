import { describe, expect, it } from 'vitest'
import { instants, offsetAt, validZone } from '../src/clock.ts'

describe('wall clock in a zone', () => {
  it('maps an ordinary wall time to one instant', () => {
    expect(instants({ year: 2027, month: 6, day: 1, hour: 2, minute: 30 }, 'Europe/Berlin')).toEqual([Date.parse('2027-06-01T00:30:00Z')])
  })

  it('has no 02:30 in Berlin on the night clocks go forward', () => {
    expect(instants({ year: 2027, month: 3, day: 28, hour: 2, minute: 30 }, 'Europe/Berlin')).toEqual([])
  })

  it('has two 02:30s in Berlin on the night clocks go back', () => {
    expect(instants({ year: 2027, month: 10, day: 31, hour: 2, minute: 30 }, 'Europe/Berlin')).toEqual([Date.parse('2027-10-31T00:30:00Z'), Date.parse('2027-10-31T01:30:00Z')])
  })

  it('handles a zone without daylight saving and UTC', () => {
    expect(offsetAt(Date.parse('2027-03-28T01:00:00Z'), 'Asia/Tokyo')).toBe(540)
    expect(instants({ year: 2027, month: 3, day: 28, hour: 2, minute: 30 }, 'UTC')).toHaveLength(1)
  })

  it('rejects unknown zones', () => {
    expect(validZone('Europe/Berlin')).toBe(true)
    expect(validZone('Mars/Olympus')).toBe(false)
  })
})
