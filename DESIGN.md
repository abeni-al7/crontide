---
name: Crontide
description: A crontab printed as an Admiralty list of lights, every job a numbered entry with its cron line as its characteristic and its year as a strip of ticks at one scale, with red only where a run will not happen as expected.
colors:
  shell: "#16232e"
  shell-2: "#2a3a48"
  shell-tint: "#dfe7ed"
  on-shell: "#f0f4f7"
  on-shell-2: "#b3c1cc"
  red: "#b3261e"
  green: "#2f6b3f"
  ground: "#e9eef2"
  sheet: "#fbfcfd"
  sheet-2: "#f0f4f7"
  paper: "#ffffff"
  rule: "#bfcad3"
  rule-2: "#dde4ea"
  ink: "#16232e"
  ink-2: "#41515f"
  ink-3: "#586977"
typography:
  display:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  column-head:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.5
  tag:
    fontFamily: "'Familjen Grotesk', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.5
  data:
    fontFamily: "'Sometype Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  data-strong:
    fontFamily: "'Sometype Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  data-small:
    fontFamily: "'Sometype Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
  strip-label:
    fontFamily: "'Sometype Mono', ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    padding: "8px 24px"
    height: "60px"
  button-bar:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-bar-hover:
    backgroundColor: "{colors.shell-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "{colors.shell-2}"
  line-button:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data-small}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "26px"
  menu:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "4px 0"
    width: "380px"
  menu-item-hover:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
    padding: "12px 16px"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
    height: "400px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 24px 24px"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  verdict-band:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
  light-entry:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: "16px 0"
  mark-run:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "17px"
  mark-either:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "6px"
  mark-skipped:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    height: "23px"
    width: "6px"
  mark-doubled:
    backgroundColor: "{colors.red}"
    rounded: "{rounded.none}"
    height: "24px"
    width: "3px"
  night-figure:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
    padding: "12px"
    width: "400px"
  remark-clean:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.green}"
  crowd-row:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "8px 12px 8px 0"
  finding-lit:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 0"
  grade-misses:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-clash:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
---

# Design System: Crontide

## Overview

**Creative North Star: "The List of Lights"**

Crontide treats a crontab as a list of lights. Every lighthouse is known by its characteristic, a rhythm written as a short code, and a navigator reads the whole coast's list at once to know which light is which. Cron lines are characteristics for jobs. The page prints the crontab that way: each job is a numbered entry with its name, its cron line, its zone, its runs in the year, and under them a strip of the whole year in which a missing flash or a double flash is drawn on the date it happens.

The world is the printed list: pale chart-blue paper, near-white sheets in 1px rules, ink, and an ink band across the top. Words are Familjen Grotesk; schedules, dates, counts and line numbers are Sometype Mono. The page is dense and operational and recomputes as the engineer types. It refuses the category default for this problem, a calendar heatmap: a day is a tick on a line, never a shaded cell.

Colour is used the way lights use it. An ordinary run is a plain ink mark on paper. The red sector is for runs that will not happen as expected, and the green sector is for a job that runs clean. Nothing else on the page has a hue of its own, and every coloured state also says its word.

**Key Characteristics:**
- Ink header band; pale chart-blue ground; near-white sheet panels with 1px rules; square corners everywhere.
- The list of lights: numbered entries in ruled columns, each with a year strip at one whole-pixel scale shared by every job.
- Marks told apart by shape first: thin tick, solid bar, short tick, dashed box, double bar.
- A small night figure for each clock change that touches a run, on an axis of real hours.
- Two faces with fixed roles: Familjen Grotesk for words, Sometype Mono for schedules, dates and figures.
- Red for runs that go wrong, green for the words "Runs clean", and no other hue.
- No shadows, no gradients, no rounded corners.

## Colors

Ink on pale chart-blue paper, with two sector lights that each hold one meaning.

### Primary
- **Chart Ink** (shell): the header band, the browser theme colour and favicon ground, and the global 2px focus outline. Same value as Ink: the band and the page's ink are one material.
- **Chart Ink, Lit** (shell-2): hover fill of bar buttons and ink buttons.
- **Band Lettering** (on-shell): the wordmark and its glyph, bar-button text, and the focus outline on the band.
- **Band Lettering, Dim** (on-shell-2): the tagline and the 1px outline of bar buttons.
- **Ink Tint** (shell-tint): text selection, the Examples menu item on hover and focus, and a finding lit from a job's remark or an Explain citation.

### Secondary (red sector)
- **Red Sector** (red): the dashed box of a skipped run, the double bar of a doubled run, both in the year strip, the night figure and the legend; and the filled "Not as expected" grade tag.

### Tertiary (green sector)
- **Green Sector** (green): the words "Runs clean" in an entry's remarks, and nothing else.

### Neutral
- **Ground** (ground): page background and scrollbar track.
- **Sheet** (sheet): every panel, input, the Examples menu, line buttons, the selected tab, the inside of a skipped mark, the gap cleared around a doubled mark, and text on ink buttons.
- **Sheet, Shaded** (sheet-2): panel title strips, unselected tabs, night figures, and the problems and error boxes.
- **Paper** (paper): text on the filled red grade tag.
- **Rule** (rule): panel borders, title-strip rules, the verdict's inner divider, separators between entries, the strip's baseline and month ticks, night figure borders, tab dividers, the Explain answer's top rule.
- **Faint Rule** (rule-2): separators between verdict facts, crowded minutes and findings.
- **Ink** (ink): body text, run marks, ink buttons, the 2px verdict frame, the rule under the list's column heads, the menu, problems and error frames, input focus borders and rings, the selected tab's top rule, the outlined grade tags, the clock-change line and its label, the checkbox accent.
- **Ink, Second** (ink-2): intros, hints, the footer, the legend, column heads, zones, verdict fact labels, month and hour labels, finding explanations, unselected tab text.
- **Ink, Third** (ink-3): entry numbers, finding numbers (F1), the findings count, the night figure's axis and ticks, and the 1px border of inputs, the year select and line buttons.

### Named Rules
**The Red Sector Rule.** Red means a run that will not happen as expected: skipped, doubled, on days nobody meant, or never. Jobs that overlap or crowd a minute still run, so they are ink. Problems reading the crontab and errors are ink too, told by their words.

**The Green Sector Rule.** Green appears only as the words "Runs clean" beside a job with no findings. The verdict, buttons, ticks and confirmations are never green.

**The Word Beside It Rule.** No colour tells a state alone. Every mark drawn has its legend entry in words, each skipped or doubled run touched by a clock change is named in its night figure, and every finding carries its grade in words.

## Typography

**Body Font:** Familjen Grotesk (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Sometype Mono (with ui-monospace, monospace), weights 400 and 600 loaded.

**Character:** A sturdy, slightly irregular grotesk for what Crontide says, and a plain open mono for what it reads and counts, the way a printed list sets a light's name in text and its characteristic in figures. Mono sits a step below the text around it. Numerals are tabular.

### Hierarchy
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only.
- **Wordmark** (700, 1.375rem): "Crontide" beside its glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles; the findings count follows in third ink at 400.
- **Title** (700, 1rem): job names and finding titles; tabs use the same size.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, the verdict line at 48ch, the footer at 90ch.
- **Body Small** (400, 0.9375rem): entry text, hints, the example story, problems, citation summaries, night captions, footer.
- **Button** (700, 0.9375rem, 1): every bar and ink button.
- **Label** (400, 0.875rem): the legend and the Examples menu descriptions.
- **Column Head** (700, 0.875rem): the heads of the list of lights and of the crowded-minute table, second ink, sentence case.
- **Tag** (700, 0.8125rem): grade tags.
- **Data** (mono 400, 0.8125rem, 1.6 in the editor): the crontab textarea, inline code, the shared link, entry numbers, table figures.
- **Data Strong** (mono 600, 0.8125rem): the cron line in an entry, run counts, verdict facts, night dates.
- **Data Small** (mono 400, 0.75rem): line buttons, finding buttons and finding numbers.
- **Strip Label** (mono 400, 11px): month names under strips and hours under night figures, set as SVG text. The hour the clock changes is ink at 600; the rest are second ink.

### Named Rules
**The Characteristic Rule.** Every schedule, date, count, hour and line number is Sometype Mono; every sentence Crontide writes is Familjen Grotesk. The cron line is set directly under the job's name, as a light's characteristic is.

**The Loaded Weights Rule.** Familjen Grotesk is loaded at 400 and 700, Sometype Mono at 400 and 600. Rank inside mono is 400 against 600.

**The One Label Size Rule.** All lettering inside strips and night figures is 11px mono. Rank there comes from weight, ink and rule, never from size.

## Layout

A sticky ink header band (8px by 24px padding, 24px gaps, 60px tall) holds the wordmark, the tagline and three outlined actions on the right: Examples (with a menu), Share and Explain, each with a 16px stroke icon. Below it the work area is a 5 to 7 grid capped at 1600px with 24px gutters and padding. Left: the Crontab panel with its year select in the title strip, a 400px mono textarea, the hint and problems by line, then the example story, then the Share and Explain tabs. Right: the verdict band, the list of lights, the crowded minutes, then the findings. Panels in a column stack 24px apart.

The verdict band splits 5 to 6: the sentence and its line on the left; on the right the runs in the year, the clock changes that touch a run, and the findings count, in rows split by faint rules.

The list of lights answers to its own width, not the window's. At 700px of list width and up, each entry is one row in five columns with heads above a 1px ink rule: number (1.5rem), job and schedule (4 parts), when it runs (5 parts), runs (5.75rem, right-aligned), remarks (9.5rem), 16px apart. Narrower, the heads go and each entry stacks: number, name and count on the first line, the words, then the remarks. In both, the year strip and the night figures run the full width beneath. Entries have 16px above and below and a 1px rule between them.

At 900px and below the work area becomes one column with the reading first (verdict, list, crowded minutes, findings), then the crontab, the example story and the tabs, and the textarea is 220px. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel gaps and sides to 16px, the tagline goes, and the verdict stacks its facts under the sentence.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; findings 12px rows; the empty state 32px.

### Named Rules
**The One Scale Rule.** Every job's strip uses the same scale, a whole number of pixels per day and never fewer than 2. A narrow list gets more rows, not thinner days: twelve months in a row at 732px of list width, six at 368px, three below that.

**The Real Hours Rule.** A night figure's axis is elapsed time, six hours centred on the clock change. The local clock labels jump or repeat; the spacing does not.

## Elevation & Depth

Flat. Depth is told by material and rule: chart-blue ground, near-white sheet, shaded sheet for title strips and night figures, and the 2px ink frame of the verdict band. The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, a rule rather than elevation. The Examples menu is a sheet with a 1px ink border and no shadow.

### Named Rules
**The Seams Not Shadows Rule.** Sections are separated by 1px rules and tone (sheet against sheet-2), never by shadow or lift.

## Shapes

Square everywhere: panels, inputs, buttons, tabs, grade tags, the menu, night figures and every mark. Borders are 1px rules on panels and night figures; 1px third ink on inputs and line buttons; 1px ink on the menu and the problems and error boxes; 2px ink around the verdict band.

The day mark is the system's one silhouette, and its state is given by its form. On a 26px strip with a 1px baseline: a day with one run is a 17px ink tick one pixel narrower than the day, so neighbours stay apart; a day with several runs fills its whole width, so a busy job reads as a solid bar; a day that matches only one of two day fields is a 6px tick on the baseline. A skipped run is a 6 by 23px box outlined in 1.5px red dashes (3 on, 2 off) with nothing inside. A doubled run is two 3px red bars 24px tall with a 2px gap, on a patch cleared of its neighbours. Red marks are wider than a day and drawn last, so a single one is seen in a year of ticks.

Month ticks hang below the baseline with the month's name beside them. The clock change in a night figure is a dotted ink line (2 on, 2 off). The wordmark glyph says the same thing in small: four vertical strokes, the third one dashed.

### Named Rules
**The Missing Flash Rule.** A skipped run is an empty dashed outline where the tick would be and a doubled run is a pair of bars. With the colours removed, the strip still reads.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 44px min height, 0 16px padding, 1px border, 8px gap to a 16px stroke icon.
- **Bar:** on the ink band, transparent with a dim-lettering outline; hover fills with lit ink; the focus outline switches to band lettering. On phones the three share one row equally.
- **Ink:** the primary action in a panel (Make a link, Copy link, Explain this crontab, Open the server example). Ink fill, sheet text, lit-ink hover.
- **Line:** "line 6" or "F1": a 26px sheet button in small mono with a third-ink border that turns ink on hover, its hit area extended 9px above and below. A line button selects that line in the editor; a finding button lights and scrolls to the finding.
- **Link:** "choose one" in a hint is an underlined inline text button (3px offset). Citations (F1) in an Explain answer are underlined mono buttons; a citation to a finding that does not exist is struck through in second ink.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves. Jumps to a line or a finding scroll smoothly, or at once for readers who ask for less motion.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is sheet with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** sheet on the ground.
- **Border:** 1px rule; 2px ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; it can hold one control at its right end, as the Crontab panel does with the year.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Crontab textarea:** sheet, 1px third-ink border, 12px padding, data type, vertical resize, no wrap, 400px tall (220px at 900px and below); a file can be dropped on the whole panel.
- **Text and mono inputs:** 44px tall, 1px third-ink border, 0 12px padding; the shared link is a read-only mono input that selects on focus, beside the Copy link button.
- **Year select:** a native select in mono with the same border, beside its bold label.
- **Checkbox:** 18px, ink accent.
- **Focus:** text fields turn their border ink with a 2px ink ring at 0 offset; everything else gets the 2px outline at 2px offset.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its line button. Errors are ink and bold, never red.

### Navigation
The header band is the only navigation: the wordmark home link with its glyph, the tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, ink-tinted on hover and focus.

### Verdict Band
A 2px ink frame around the verdict sentence in display type ("Some runs will not happen when you expect", "The schedule runs, with crowded minutes" or "Every job runs when you expect") and one line in second ink that names the jobs. On the right three facts, each a label in second ink with its figure in strong mono. The band is always ink, whatever the verdict.

### List of Lights (signature)
A panel titled "Every job in 2027" (the chosen year). Under the title a legend in words shows only the marks present. Then the entries, numbered in third-ink mono:
- **Job and schedule:** the name in title type, the cron line under it in strong mono.
- **When it runs:** the schedule in plain words ("at 00:00 on days 1 to 7 of the month, and on every Monday"), the zone under it in second ink.
- **Runs:** the count in strong mono and the word "runs".
- **Remarks:** one button per finding (F1, F2) or "Runs clean" in bold green, then the line button.
- **Year strip:** the day marks on their baseline with month names beneath, full width. Each strip is one image with a text alternative giving the days it runs and any skipped or doubled dates.
- **Night figures:** for each clock change that touches a run, a shaded box up to 400px wide with a caption ("28 Mar 2027 02:30 never shows on the clock"), hour labels, the dotted change line marked "forward 1 h" or "back 1 h", and the runs of that night in ink or red. Two sit side by side where there is room.

### Crowded Minutes
A plain table with faint rules between rows and no vertical ones: the UTC minute in mono, the jobs that start together, then the days and the combined weight in mono at the right. With no crowd, the panel says in a sentence what would count as one.

### Findings
A panel titled "Findings" with its count. Each finding is a row split by faint rules: a mono number (F1), a grade tag, its line buttons, then the title in bold, the reason in second ink, and "Fix." with the change. Grade tags are 0 8px, tag type, square, 1px border: "Not as expected" filled red with paper text; "Overlaps" and "Crowded" outlined in ink. A finding reached from a remark or a citation is lit with ink tint and a 2px ink outline at 4px offset. With no findings the panel says there is nothing to fix in the year.

## Do's and Don'ts

### Do:
- **Do** print each job as a numbered entry with its cron line directly under its name.
- **Do** draw every strip on the page at the same whole-pixel scale, and add rows when the list is narrow.
- **Do** draw a skipped run as an empty dashed red box and a doubled run as two red bars, on their own dates.
- **Do** keep red for runs that will not happen as expected, with words beside every use.
- **Do** keep green for "Runs clean" alone.
- **Do** set schedules, dates, counts and line numbers in Sometype Mono at 400 or 600, a step below the surrounding text.
- **Do** name the zone beside a schedule, and UTC at the head of the crowded minutes.
- **Do** keep every corner square and rules 1px (2px for the verdict frame and focus).

### Don't:
- **Don't** draw the year as a calendar heatmap or shade a day by how many runs it has.
- **Don't** stretch or squeeze one job's strip to fit its own data.
- **Don't** use red for overlaps, crowded minutes, crontab problems or errors; those are ink, told by their words.
- **Don't** colour the verdict band, buttons or confirmations green.
- **Don't** add shadows, gradients or rounded corners; the inset 3px rule on the selected tab is a rule.
- **Don't** ask Sometype Mono for 700 or Familjen Grotesk for anything but 400 and 700.
