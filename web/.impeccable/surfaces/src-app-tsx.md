---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Crontide web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: engineers who own scheduled jobs and reviewers of crontab changes. Job: see a year of runs for every job, and which runs are skipped, doubled, crowded, overlapping or on days nobody meant. Content: the crontab editor, the verdict, the year chart (signature), the crowded-minute list, findings with line and fix, share and explain.

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: A crontab is a list of lights. Every lighthouse is known by its characteristic, a rhythm written as a short code ("Fl(2) 10s": two flashes every ten seconds), and a navigator reads the whole coast's list at once to know which light is which. Cron lines are characteristics for jobs. Crontide prints the crontab as an Admiralty-style list of lights: each job a numbered entry with its characteristic, its zone, and a strip of its year where a missing flash (skipped on a clock change) or a double flash (doubled) is drawn where it happens. Refuses the category default: a calendar heatmap.

OWN-WORLD: The printed list of lights. Pale chart-blue paper (#e9eef2), sheets #fbfcfd, ink #16232e. Light colours only for what lights are: white light for ordinary runs (drawn as ink marks on paper), red sector (#b3261e) only for runs that will not happen as expected, green sector (#2f6b3f) only for a job that runs clean. Mono for characteristics and dates, a sturdy grotesk for words. Square corners, 1px rules, no shadows, no gradients.

STORY: The engineer pastes the crontab (or opens an example), reads the verdict, reads the list of lights top to bottom (each job's characteristic and its year strip), sees missing and double flashes in red at their dates, reads the crowded minutes, then the findings with line and fix, then shares or explains.

FIRST VIEWPORT: Ink header band: wordmark, Examples, Share, Explain. Left 5 of 12: crontab editor and problems. Right 7: verdict, then the list of lights (signature), then crowded minutes, then findings.

FORM: Lighthouse list of lights, candidate 3 of 7, seed:88198df63f307b7c. Signature move: the list of lights. Each job is a numbered entry: name, the cron line as its characteristic, zone, runs per year, and a year strip at one exact scale for every job (from the botanical folio: every plate at the same scale and ground), with runs as ticks and clock-change gaps and doubles as red marks at their dates. Raises: dense boxed entries with tiny exact type (from the high-density site, taken only for entry density); one type size in the strips' date labels with rank by weight and rule (from the timetable slide rack). Signage, event catalog and emission-line rail declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
