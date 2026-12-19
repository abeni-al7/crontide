# Architecture

Crontide is a TypeScript library that runs in the browser, in a Node CLI and in tests, and a static React app on top of it. There is no server.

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
  describe.ts  a schedule in plain words
  cli.ts       crontide check
web/src
  App.tsx                the page: crontab, year, share link, panels
  components/Lights.tsx  the list of lights: entries, year strips, clock-change nights
  lib/view.ts            what those draw, as plain data, so it is tested without a browser
  lib/explain.ts         the Gemini prompt: names, schedules and findings, never commands
```

## Wall time to instants

A schedule says "02:30", which is a wall-clock time in a zone. To find when it really happens, `clock.ts` first finds every offset change in that zone for the year, by asking Intl once a day and narrowing down each change to the minute. Between two changes the offset is fixed, so a wall time is one subtraction, and it counts only if the result falls inside that stretch. On an ordinary day one stretch fits. On the night clocks go forward none does, because the zone's clock never shows that time. On the night they go back two do, because it shows it twice. The zone rules come from the runtime's own database (Intl), so they are as current as the browser or Node.

The table matters for speed. Asking Intl for each run took 35 seconds for one every-minute job; with the table it takes under half a second.

A job that runs in every hour of the day is never reported as skipped or doubled. It keeps its rhythm through the change, and no run is lost or repeated.

## Limits

- The crontab is capped at 100 KB and 200 jobs.
- A year of runs is capped at 600,000 per job (an every-minute job has 525,600), and at 6 million for the whole crontab, so a shared link cannot stall the tab.
- Shared links over 8,000 characters are refused; unpacked data is capped and checked for shape.

## Security

The crontab is only read, never run. Commands are shown as text. The site serves a strict Content Security Policy that allows scripts, styles and fonts only from the site itself, and network requests only to the site and, for Explain, Google's Gemini endpoint.
