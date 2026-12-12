# 3. Job weight and duration live in trailing comments

To find crowded minutes and runs that overlap, Crontide needs two facts cron does not have: how heavy a job is on shared resources and how long it takes. A separate file would drift from the crontab. A trailing comment (`# weight=5 takes=40m`) stays on the job's own line, survives copy and paste, and cron ignores it.

Both are optional. Without a weight a job counts 1; without a duration the overlap check is skipped for it. A crowded minute needs at least three jobs and a combined weight of 5, so one heavy job beside a light one is not reported as a crowd.
