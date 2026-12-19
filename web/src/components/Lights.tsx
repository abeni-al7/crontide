import { useEffect, useMemo, useRef, useState } from 'react'
import { describe, longDate, type Job, type Report, type Runs } from '@crontide/core'
import { count, findingsFor, nights, stripLayout, yearDays, type DayKind, type Night } from '../lib/view.ts'

const STRIP = 26
const LABEL = 15

/** The signature: every job as a numbered entry, with its year at one scale. */
export function Lights({ report, onFinding, onLine }: { report: Report; onFinding: (n: number) => void; onLine: (line: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e!.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const drawn = useMemo(() => report.jobs.map((job, k) => yearDays(job, report.runs[k]!, report.year)), [report])
  const kinds = new Set(drawn.flat())
  return (
    <section className="panel" id="lights" aria-labelledby="lights-h">
      <h2 id="lights-h" className="panel-title">
        Every job in {report.year}
      </h2>
      <Legend kinds={kinds} />
      <div className="lights-box" ref={box}>
        <p className="light-heads" aria-hidden="true">
          <span>No.</span>
          <span>Job and schedule</span>
          <span>When it runs</span>
          <span>Runs</span>
          <span>Remarks</span>
        </p>
        <ol className="lights">
          {report.jobs.map((job, k) => (
            <Light key={k} n={k + 1} job={job} runs={report.runs[k]!} days={drawn[k]!} year={report.year} width={width} cites={findingsFor(job, report)} onFinding={onFinding} onLine={onLine} />
          ))}
        </ol>
      </div>
    </section>
  )
}

const LEGEND: [DayKind, string][] = [
  ['run', 'A day with one run'],
  ['many', 'A day with several runs'],
  ['either', 'Matches only one of its two day fields'],
  ['skipped', 'A run is skipped'],
  ['doubled', 'A run can happen twice'],
]

function Legend({ kinds }: { kinds: Set<DayKind> }) {
  if (!LEGEND.some(([k]) => kinds.has(k))) return null
  return (
    <ul className="legend">
      {LEGEND.filter(([k]) => kinds.has(k)).map(([k, label]) => (
        <li key={k}>
          <svg width="10" height={STRIP} aria-hidden="true">
            <Mark kind={k} x={k === 'many' ? 0 : 4} scale={k === 'many' ? 10 : 2} />
          </svg>
          {label}
        </li>
      ))}
    </ul>
  )
}

/** One day. Red marks are wider than a day so a single one is seen in a year of ticks. */
function Mark({ kind, x, scale }: { kind: DayKind; x: number; scale: number }) {
  if (kind === 'none') return null
  if (kind === 'run') return <rect className="m-run" x={x} y={5} width={scale - 1} height={STRIP - 9} />
  if (kind === 'many') return <rect className="m-run" x={x} y={5} width={scale} height={STRIP - 9} />
  if (kind === 'either') return <rect className="m-run" x={x} y={STRIP - 10} width={scale - 1} height={6} />
  if (kind === 'skipped') return <rect className="m-skipped" x={x - 2.5} y={1.5} width={6} height={STRIP - 3} />
  return (
    <g className="m-doubled">
      <rect x={x - 4} y={1} width={10} height={STRIP - 2} className="m-clear" />
      <rect x={x - 3} y={1} width={3} height={STRIP - 2} />
      <rect x={x + 2} y={1} width={3} height={STRIP - 2} />
    </g>
  )
}

interface LightProps {
  n: number
  job: Job
  runs: Runs
  days: DayKind[]
  year: number
  width: number
  cites: number[]
  onFinding: (n: number) => void
  onLine: (line: number) => void
}

function Light({ n, job, runs, days, year, width, cites, onFinding, onLine }: LightProps) {
  const figures = useMemo(() => nights(job, runs, year), [job, runs, year])
  return (
    <li className="light">
      <span className="light-n mono" aria-hidden="true">
        {n}
      </span>
      <div className="light-who">
        <h3>{job.name}</h3>
        <p className="light-code mono">{job.cron.source}</p>
      </div>
      <p className="light-words">
        {describe(job.cron)}
        <span>{job.zone}</span>
      </p>
      <p className="light-count">
        <strong className="mono">
          {runs.capped ? 'over ' : ''}
          {count(runs.at.length)}
        </strong>{' '}
        {runs.at.length === 1 ? 'run' : 'runs'}
      </p>
      <p className="light-state">
        {runs.at.length === 0 && <span className="is-never">Never runs</span>}
        {cites.length ? (
          cites.map((c) => (
            <button key={c} type="button" className="line-btn mono" onClick={() => onFinding(c)} aria-label={`Finding ${c} for ${job.name}`}>
              F{c}
            </button>
          ))
        ) : (
          <span className="is-clean">Runs clean</span>
        )}
        <button type="button" className="line-btn mono" onClick={() => onLine(job.line)}>
          line {job.line}
        </button>
      </p>
      <div className="light-year">{width > 0 && <Strip days={days} year={year} width={width} label={summary(job, runs, days)} />}</div>
      {figures.length > 0 && (
        <div className="nights">
          {figures.map((f) => (
            <NightFigure key={f.at} night={f} zone={job.zone} />
          ))}
        </div>
      )}
    </li>
  )
}

function summary(job: Job, runs: Runs, days: DayKind[]): string {
  const on = days.filter((d) => d !== 'none').length
  const gaps = runs.gaps.map((g) => `${g.kind} on ${longDate(g.wall.slice(0, 10))}`)
  return `${job.name} runs on ${on} days of the year${days.includes('many') ? ', several times a day' : ''}${gaps.length ? `; ${[...new Set(gaps)].join(', ')}` : ''}.`
}

function Strip({ days, year, width, label }: { days: DayKind[]; year: number; width: number; label: string }) {
  const { scale, rows } = stripLayout(width, year)
  const w = Math.max(...rows.map((r) => r.to - r.from)) * scale + 6
  return (
    <div role="img" aria-label={label} className="strip">
      {rows.map((r) => (
        <svg key={r.from} width={w} height={STRIP + LABEL} aria-hidden="true">
          <line className="strip-base" x1={0} x2={(r.to - r.from) * scale} y1={STRIP - 3.5} y2={STRIP - 3.5} />
          {r.months.map((m) => {
            const x = (m.day - r.from) * scale
            return (
              <g key={m.label}>
                <line className="strip-month" x1={x + 0.5} x2={x + 0.5} y1={STRIP - 3} y2={STRIP + LABEL - 2} />
                <text x={x + 5} y={STRIP + LABEL - 4}>
                  {m.label}
                </text>
              </g>
            )
          })}
          {/* Red marks last, so a neighbour never covers one. */}
          {[false, true].map((red) => days.slice(r.from, r.to).map((k, i) => ((k === 'skipped' || k === 'doubled') === red ? <Mark key={`${red}${i}`} kind={k} x={i * scale} scale={scale} /> : null)))}
        </svg>
      ))}
    </div>
  )
}

const W = 320
const PAD = 22

/** The night the clocks change, hour by real hour: the local clock jumps, the axis does not. */
function NightFigure({ night, zone }: { night: Night; zone: string }) {
  const x = (t: number) => PAD + ((t - night.from) / (night.to - night.from)) * (W - 2 * PAD)
  const change = x(night.at)
  const twice = night.marks.filter((m) => m.kind === 'doubled')
  const first = [...new Set(twice.map((m) => m.label))]
  const text = night.forward ? `${night.skipped.join(', ')} never shows on the clock` : `${first.join(', ')} shows twice`
  return (
    <figure className="night">
      <figcaption>
        <strong className="mono">{longDate(night.date)}</strong> {text}
      </figcaption>
      <svg viewBox={`0 0 ${W} 74`} width={W} height={74} role="img" aria-label={`${zone}, ${longDate(night.date)}: the clock goes ${night.forward ? 'forward' : 'back'} ${night.shift} minutes, so ${text}.`}>
        <line className="night-axis" x1={x(night.from)} x2={x(night.to)} y1={44.5} y2={44.5} />
        {night.hours.map((h) => (
          <g key={h.t}>
            <line className="night-tick" x1={x(h.t)} x2={x(h.t)} y1={44} y2={50} />
            <text className={h.t === night.at ? 'is-change' : ''} x={x(h.t)} y={64} textAnchor="middle">
              {h.label}
            </text>
          </g>
        ))}
        <line className="night-change" x1={change} x2={change} y1={6} y2={50} />
        <text className="night-note" x={change + (night.forward ? 10 : -6)} y={14} textAnchor={night.forward ? 'start' : 'end'}>
          {night.forward ? 'forward' : 'back'} {night.shift === 60 ? '1 h' : `${night.shift} min`}
        </text>
        {night.marks.map((m) => (
          <rect key={m.t} className={m.kind === 'doubled' ? 'night-twice' : 'm-run'} x={x(m.t) - 2} y={22} width={4} height={22} />
        ))}
        {night.skipped.length > 0 && <rect className="m-skipped" x={change - 4} y={22} width={8} height={21} />}
      </svg>
    </figure>
  )
}
