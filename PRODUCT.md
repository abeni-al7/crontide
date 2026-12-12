# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (Vixie cron parser, wall-clock to instants through Intl, a year of runs per job, crontab reader with CRON_TZ and per-job notes, findings, share links, CLI) that runs in the browser, in Node and in tests. React + Vite frontend, static, no backend: a shared link carries the crontab compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Backend and platform engineers who own scheduled jobs, and reviewers of a crontab or CronJob change. They can read a cron expression; they do not check it against daylight-saving dates, the day-field OR rule, or the other jobs that start in the same minute. (inferred)

## Product Purpose

Crontide lays a year of runs out for every job in a crontab and reports the runs that will not happen when expected: skipped or doubled on a clock change, run on days the author did not mean, never run at all, overlapping themselves, or crowded into one minute with other heavy jobs. Success: the engineer knows which jobs to move, to when, and why.

## Positioning

A cron line is read one at a time. Crontide reads the whole year at once, in the zone the job really runs in.

## Operating Context

A browser tab beside the crontab or the CronJob manifest; a shared link goes into the review. In CI the same check runs as `crontide check crontab.txt`.

## Capabilities and Constraints

- Vixie cron semantics; the findings say where Kubernetes CronJob and other schedulers differ.
- Zone rules come from the reader's runtime (Intl), not a bundled database.
- The crontab is read, never run; it never leaves the tab unless shared (URL fragment) or explained (findings only).
- Examples use made-up jobs.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: 02:30 in Europe/Berlin does not exist on 28 March 2027 and happens twice on 31 October 2027; New York skips 02:00 and 02:30 on 14 March 2027; `0 0 1-7 * 1` runs on any day 1 to 7 or any Monday; `0 0 30 2 *` never runs; a 15-minute job every 10 minutes overlaps; four jobs at UTC midnight with weights 2, 2, 1 and 1 form a crowd.

## Product Principles

1. Read the whole year, in the zone the job really runs in.
2. Every finding names the job, the line, the dates and a fix.
3. Say where schedulers disagree instead of guessing.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Missed, crowded and clean are told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
