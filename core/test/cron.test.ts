import { describe, expect, it } from 'vitest'
import { dayMatches, impossible, ored, parseCron } from '../src/cron.ts'

const list = (s: Set<number>) => [...s].sort((a, b) => a - b)

describe('cron fields', () => {
  it('reads lists, ranges, steps and names', () => {
    const c = parseCron('*/15 9-17/4 1,15 jan-mar mon-fri')
    expect(list(c.minute.values)).toEqual([0, 15, 30, 45])
    expect(list(c.hour.values)).toEqual([9, 13, 17])
    expect(list(c.dom.values)).toEqual([1, 15])
    expect(list(c.month.values)).toEqual([1, 2, 3])
    expect(list(c.dow.values)).toEqual([1, 2, 3, 4, 5])
  })

  it('treats 7 as Sunday and expands macros', () => {
    expect(list(parseCron('0 0 * * 7').dow.values)).toEqual([0])
    expect(list(parseCron('@weekly').dow.values)).toEqual([0])
    expect(list(parseCron('@hourly').hour.values)).toHaveLength(24)
  })

  it('rejects malformed schedules with a reason', () => {
    expect(() => parseCron('0 0 * *')).toThrow(/five fields/)
    expect(() => parseCron('60 * * * *')).toThrow(/outside 0 to 59/)
    expect(() => parseCron('0 0 * * 5-1')).toThrow(/backwards/)
    expect(() => parseCron('*/0 * * * *')).toThrow(/at least 1/)
    expect(() => parseCron('@reboot')).toThrow(/start-up/)
  })
})

describe('day rules', () => {
  it('ORs day of month and day of week when both are restricted', () => {
    const c = parseCron('0 0 1-7 * 1')
    expect(ored(c)).toBe(true)
    // 2027-01-11 is a Monday outside 1-7; 2027-01-03 is a Sunday inside it.
    expect(dayMatches(c, 11, 1, 1)).toBe(true)
    expect(dayMatches(c, 3, 1, 0)).toBe(true)
    expect(dayMatches(c, 12, 1, 2)).toBe(false)
  })

  it('uses only the restricted field when the other is a star', () => {
    expect(dayMatches(parseCron('0 0 * * 1'), 12, 1, 2)).toBe(false)
    expect(dayMatches(parseCron('0 0 15 * *'), 15, 1, 5)).toBe(true)
  })

  it('finds days that no allowed month has', () => {
    expect(impossible(parseCron('0 0 30 2 *'))).toBe(true)
    expect(impossible(parseCron('0 0 29 2 *'))).toBe(false)
    expect(impossible(parseCron('0 0 31 4,6 *'))).toBe(true)
  })
})
