// The Explain prompt: each job's name, schedule and zone, and the findings, numbered so the answer can cite them.
// Commands are not sent: they can hold paths, hosts and secrets.

import { VERDICT_TEXT, describe, type Report } from '@crontide/core'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping an engineer review a crontab.', `Year checked: ${r.year}. Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Jobs:']
  for (const j of r.jobs) lines.push(`- ${j.name}: ${j.cron.source} (${describe(j.cron)}) in ${j.zone}`)
  lines.push('Findings (F number, level, what):')
  if (!r.findings.length) lines.push('None.')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.level}) ${f.title}. ${f.detail} Suggested fix: ${f.fix}`))
  lines.push('', 'In plain English, under 160 words:', '1. Which runs will not happen as expected, and when, citing findings as [F1], [F2].', '2. Which job to change first, and to what.', 'Cite only findings that exist. No headings, no bold.')
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
