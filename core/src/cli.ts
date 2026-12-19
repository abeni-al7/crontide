#!/usr/bin/env node
// crontide check crontab.txt [--year 2027] [--fail-on misses|clash|never]
// Prints the findings; exits 1 when runs are missed (or crowded, with --fail-on clash).

import { readFileSync } from 'node:fs'
import { analyze, VERDICT_TEXT } from './report.ts'

const args = process.argv.slice(2)
const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const file = args[0] === 'check' ? args[1] : undefined
const failOn = opt('--fail-on') ?? 'misses'
const year = Number(opt('--year') ?? new Date().getUTCFullYear() + 1)
if (!file || !['misses', 'clash', 'never'].includes(failOn) || !Number.isInteger(year) || year < 1970 || year > 2100) {
  console.error('usage: crontide check crontab.txt [--year 2027] [--fail-on misses|clash|never]')
  process.exit(2)
}

const r = analyze(readFileSync(file, 'utf8'), year)
if (r.problems.length) {
  for (const p of r.problems) console.error(`${file}:${p.line}: ${p.message}`)
  process.exit(2)
}
console.log(`${VERDICT_TEXT[r.verdict].title} (${year})`)
for (const [k, j] of r.jobs.entries()) console.log(`  ${j.name}: ${r.runs[k]!.at.length} runs in ${j.zone}`)
if (r.findings.length) console.log('')
for (const f of r.findings) console.log(`${file}:${f.line}: [${f.level}] ${f.title}\n    ${f.fix}`)
process.exit(failOn === 'never' ? 0 : r.verdict === 'misses' || (failOn === 'clash' && r.verdict === 'clash') ? 1 : 0)
