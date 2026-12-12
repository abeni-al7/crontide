# 1. Model Vixie cron, and say where others differ

There is no single cron. Vixie cron and its descendant cronie are what most Linux servers run; Kubernetes CronJob uses a Go library; systemd timers have their own calendar syntax. They agree on the five fields and differ at the edges: whether day of month and day of week are ORed, and what happens to a run whose wall time is skipped or repeated by a clock change.

Crontide parses with Vixie's rules, because that is what a pasted crontab means, including the OR rule when both day fields are restricted. For clock changes it reports the wall times that do not exist or exist twice rather than guessing one scheduler's behaviour, and the finding says how the common schedulers handle them.
