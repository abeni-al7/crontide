# Crontide

A year of your cron jobs, checked.

A cron line is easy to write and easy to get wrong in ways that show up months later. A 02:30 backup in Berlin has no 02:30 on the night the clocks go forward, and two of them on the night they go back. `0 0 1-7 * 1` looks like "the first Monday" and runs on 124 days a year. Every nightly job sits at midnight, so they all start in the same minute.

Crontide reads the crontab and works out every run of the year, in the zone each job really runs in. It prints them like a mariner's list of lights: a numbered entry per job with its schedule in words and its whole year at one scale, with skipped and doubled runs marked in red on their dates. For each clock change that touches a run it draws the night hour by hour.

Findings, each with the line it comes from and a fix:
- a run skipped when clocks go forward, or doubled when they go back;
- both day fields set, so the job runs when either matches;
- a date that never comes, such as 30 February;
- a job that takes longer than the gap to its next run;
- several heavy jobs starting in the same minute.

**Live:** https://crontide-cron.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Crontide on a server crontab with a backup at 02:30 Berlin time](docs/media/crontide-demo.gif)

## Examples

| Crontab | What Crontide finds |
| --- | --- |
| A server crontab with the usual traps | The 02:30 Berlin backup is skipped on 28 March 2027 and can run twice on 31 October. The "first Monday" report runs on 124 days. Four jobs start together at 00:00 UTC, and a 15-minute sync runs every 10 minutes. |
| The same jobs, fixed | The backup runs in UTC, the midnight jobs are spread out, the report checks the date itself and the sync has room to finish. No findings. |
| Teams in three zones | Three digests at 09:00 New York, 14:00 London and 19:30 Kolkata look unrelated and all start at 14:00 UTC for most of the year. |

## Use it

In the browser, paste a crontab or open an example, and pick the year. A `CRON_TZ=` line sets the zone for the jobs below it. A note after a command tells Crontide more about the job:

```
30 2 * * *  /usr/local/bin/backup  # name=backup weight=5 takes=40m
```

Share makes a link with the crontab compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key; it sends names, schedules and findings, never the commands.

In CI, from a clone of this repository:

```sh
node core/src/cli.ts check crontab.txt --year 2027                  # fails when a run will not happen as expected
node core/src/cli.ts check crontab.txt --year 2027 --fail-on clash  # also fails on overlaps and crowded minutes
```

## What it does not do

- It never runs a command.
- It follows Vixie cron for what a schedule means. What a scheduler does on the night of a clock change varies, and the finding says how; Crontide marks the night either way.
- `@reboot` lines have no schedule, so they are listed and left out.
- Time zone rules come from your browser or Node. A government that changes its rules later will not be in an old one.

## Run it locally

Needs Node 22.18 or later.

```sh
npm install
npm run dev -w web        # http://localhost:5280
npm test                  # core and web
```

## Docs

- [Spec](docs/SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- Decisions: [1. Model Vixie cron, and say where others differ](docs/adr/0001-vixie-semantics.md), [2. Use the runtime's zone rules instead of bundling a database](docs/adr/0002-intl-zone-rules.md), [3. Job weight and duration live in trailing comments](docs/adr/0003-weights-in-comments.md)
