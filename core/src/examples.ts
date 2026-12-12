// Made-up crontabs.

export interface Example {
  id: string
  title: string
  story: string
  text: string
}

export const EXAMPLES: Example[] = [
  {
    id: 'server',
    title: 'A server crontab with the usual traps',
    story: 'A nightly backup at 02:30 Berlin time, three jobs at UTC midnight, a "first Monday" report and a sync that sometimes runs long.',
    text: `# Jobs on the app server.
SHELL=/bin/sh
MAILTO=ops@example.com

CRON_TZ=Europe/Berlin
30 2 * * *    /usr/local/bin/backup --full        # name=backup weight=5 takes=40m

CRON_TZ=UTC
0 0 * * *     /opt/jobs/export-orders.sh          # weight=2 takes=10m
0 0 * * *     /opt/jobs/cleanup-sessions.sh       # weight=2
0 0 1-7 * 1   /opt/jobs/monthly-report.sh         # name=first-monday-report weight=1
*/10 * * * *  /opt/jobs/sync-inventory.sh         # takes=15m
`,
  },
  {
    id: 'fixed',
    title: 'The same jobs, fixed',
    story: 'Backup moved to UTC, midnight jobs spread out, the report checks the date itself, and the sync holds a lock.',
    text: `# The same jobs, rescheduled.
SHELL=/bin/sh

CRON_TZ=UTC
40 1 * * *    /usr/local/bin/backup --full        # name=backup weight=5 takes=40m
0 0 * * *     /opt/jobs/export-orders.sh          # weight=2 takes=10m
20 0 * * *    /opt/jobs/cleanup-sessions.sh       # weight=2
0 9 * * 1     [ "$(date +\\%d)" -le 7 ] && /opt/jobs/monthly-report.sh  # name=first-monday-report
*/20 * * * *  flock -n /tmp/sync.lock /opt/jobs/sync-inventory.sh       # name=sync-inventory takes=15m
`,
  },
  {
    id: 'zones',
    title: 'Teams in three zones',
    story: 'Three offices each send a digest at a local time that looks different, and all three land on 14:00 UTC for most of the year. New York also rotates logs at 02:00.',
    text: `# Morning digests per office.
CRON_TZ=America/New_York
0 9 * * 1-5   /opt/digest.sh --office nyc          # name=digest-nyc weight=2
0 2 * * *     /opt/rotate-logs.sh                  # name=rotate-nyc

CRON_TZ=Europe/London
0 14 * * 1-5  /opt/digest.sh --office ldn          # name=digest-ldn weight=2

CRON_TZ=Asia/Kolkata
30 19 * * 1-5 /opt/digest.sh --office blr          # name=digest-blr weight=2
`,
  },
]
