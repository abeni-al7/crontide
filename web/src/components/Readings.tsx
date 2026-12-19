import { PEAK_JOBS, PEAK_WEIGHT, VERDICT_TEXT, isCrowd, longDate, verdictLine, type Report } from '@crontide/core'
import { count, grade } from '../lib/view.ts'
import { Coded } from './Coded.tsx'

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const runs = report.runs.reduce((n, r) => n + r.at.length, 0)
  const dates = [...new Set(report.runs.flatMap((r) => r.gaps.map((g) => g.wall.slice(0, 10))))].sort()
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{verdictLine(report)}</p>
      </div>
      <dl className="verdict-facts">
        <div>
          <dt>Runs in {report.year}</dt>
          <dd className="mono">{count(runs)}</dd>
        </div>
        <div>
          <dt>Clock changes that touch a run</dt>
          <dd className="mono">{dates.length ? dates.slice(0, 2).map((d) => longDate(d)).join(', ') + (dates.length > 2 ? ` and ${dates.length - 2} more` : '') : 'none'}</dd>
        </div>
        <div>
          <dt>Findings</dt>
          <dd className="mono">{report.findings.length}</dd>
        </div>
      </dl>
    </section>
  )
}

export function Crowds({ report }: { report: Report }) {
  const crowds = report.peaks.filter(isCrowd)
  return (
    <section className="panel" id="crowds" aria-labelledby="crowds-h">
      <h2 id="crowds-h" className="panel-title">
        Crowded minutes
      </h2>
      {crowds.length ? (
        <table className="crowds">
          <thead>
            <tr>
              <th scope="col">UTC</th>
              <th scope="col">Jobs that start together, at the worst</th>
              <th scope="col">Days</th>
              <th scope="col">Weight</th>
            </tr>
          </thead>
          <tbody>
            {crowds.slice(0, 6).map((p) => (
              <tr key={p.minute}>
                <td className="mono">{hhmm(p.minute)}</td>
                <td>{p.jobs.map((j) => j.name).join(', ')}</td>
                <td className="mono">{p.worstDays}</td>
                <td className="mono">{p.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="panel-intro">No minute starts {PEAK_JOBS} or more jobs with a combined weight of {PEAK_WEIGHT}. Set a job's weight with a note after its command, such as <span className="mono"># weight=3</span>.</p>
      )}
      {crowds.length > 6 && <p className="panel-intro">{crowds.length - 6} more minutes are as crowded or less.</p>}
    </section>
  )
}

export function Findings({ report, lit, onLine }: { report: Report; lit: number | null; onLine: (line: number) => void }) {
  return (
    <section className="panel" id="findings" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings {report.findings.length > 0 && <span className="count">{report.findings.length}</span>}
      </h2>
      {!report.findings.length && <p className="panel-intro">Nothing to fix in {report.year}. Check again when you add a job or change a zone.</p>}
      <ol className="findings">
        {report.findings.map((f, i) => (
          <li key={i} id={`finding-${i + 1}`} tabIndex={-1} className={`finding${lit === i + 1 ? ' is-lit' : ''}`}>
            <p className="finding-head">
              <span className="finding-n mono">F{i + 1}</span>
              <span className={`grade grade-${f.level}`}>{grade(f)}</span>
              {(f.lines ?? [f.line]).map((line) => (
                <button key={line} type="button" className="line-btn mono" onClick={() => onLine(line)}>
                  line {line}
                </button>
              ))}
            </p>
            <h3 className="finding-title">{f.title}</h3>
            <p className="finding-why">
              <Coded text={f.detail} />
            </p>
            <p className="finding-fix">
              <strong>Fix.</strong> <Coded text={f.fix} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
