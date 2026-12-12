# Crontide: spec

## Problem

Cron schedules look simple and fail in ways nobody sees until a night goes wrong. A job set for 02:30 in a time zone with daylight saving does not run on the night the clocks go forward, and runs twice (or once, depending on the scheduler) on the night they go back. Teams put every nightly job at minute 0 of the same hour, so the database takes the backup, the report export and the cleanup at once. And `0 0 1-7 * 1` does not mean "the first Monday": standard cron runs it when the day of month is 1 to 7 OR it is a Monday.

## What it does

Crontide takes a crontab (or a list of jobs with schedule, time zone, expected duration and a weight) and lays a year of runs out on a calendar.

Findings, each with the line and a fix:
- runs skipped or doubled on daylight-saving changes, with the dates;
- the day-of-month OR day-of-week trap when both fields are set;
- schedules that can never run (`0 0 30 2 *`);
- peaks: minutes where several heavy jobs start together, with the total weight;
- jobs whose expected duration is longer than the gap to their next run, so runs overlap;
- the same schedule meaning different times for jobs in different zones.

## Users

Backend and platform engineers who own scheduled jobs; reviewers of a crontab or a Kubernetes CronJob change.

## Scope

- Runs entirely in the browser; a link carries the crontab in the URL fragment; a CLI checks a crontab in CI.
- Uses the browser's own time zone database (Intl) for daylight-saving dates.
- Models Vixie cron semantics and documents where Kubernetes CronJob and systemd timers differ.
- Gemini explain with the user's key, sending the findings only.

## Success

On the example crontab a reviewer sees within a minute that the 02:30 backup in Europe/Berlin is skipped on 28 March 2027 and doubled on 31 October 2027, that four jobs start at 00:00 with a combined weight past the limit, and that the "first Monday" report runs on ten or eleven days a month.
