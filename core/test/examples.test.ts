import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze, fromFragment, toFragment } from '../src/index.ts'

const run = (id: string) => analyze(EXAMPLES.find((e) => e.id === id)!.text, 2027)

describe('examples', () => {
  it('tell their stories', () => {
    expect(run('server').findings.map((f) => f.id)).toEqual(['skipped', 'doubled', 'or-trap', 'overlap', 'peak'])
    expect(run('fixed').verdict).toBe('clean')
    expect(run('zones').findings.map((f) => f.id)).toEqual(['skipped', 'peak'])
  })

  it('round-trip through a share link', async () => {
    const text = EXAMPLES[0]!.text
    expect(await fromFragment('#' + (await toFragment({ text })))).toEqual({ text })
    expect(await fromFragment('#k=nope')).toBeNull()
  })
})
