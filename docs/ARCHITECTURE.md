# Architecture

Crontide is a TypeScript library that runs in the browser, in a Node CLI and in tests. The web app comes next; the library is complete.

```
core/src
  cron.ts      parse one schedule: lists, ranges, steps, names, @macros; the day-of-month OR day-of-week rule
  clock.ts     wall-clock times in a named zone through Intl: zero, one or two instants per wall time
  runs.ts      every run of one schedule in one zone over a year, with skipped and doubled wall times
  crontab.ts   read a crontab: CRON_TZ lines, environment lines, comments, name/weight/takes notes
  findings.ts  what the runs mean, with the line and a fix; crowded start minutes
  report.ts    runs, peaks, findings and a verdict
  share.ts     pack the crontab into a URL fragment and unpack it, with limits
  examples.ts  three made-up crontabs
  cli.ts       crontide check
```

## Wall time to instants

A schedule says "02:30", which is a wall-clock time in a zone. To find when it really happens, `clock.ts` takes the naive UTC reading of that wall time, subtracts each UTC offset the zone uses within a day either side, and keeps the results that format back to the same wall time. On an ordinary day one offset works. On the night clocks go forward none does, because the zone's clock never shows that time. On the night they go back two do, because it shows it twice. The zone rules come from the runtime's own database (Intl), so they are as current as the browser or Node.

## Limits

- The crontab is capped at 100 KB and 200 jobs.
- A year of runs is capped at 600,000 per job (an every-minute job has 525,600).
- Shared links over 8,000 characters are refused; unpacked data is capped and checked for shape.

## Security

The crontab is only read, never run. Commands are shown as text. The site will serve the same strict Content Security Policy as the other projects in this repository, with network requests only to the site and, for Explain, Google's Gemini endpoint.
