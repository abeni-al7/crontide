import { forwardRef, useRef, useState } from 'react'
import { INPUT_LIMIT, type Problem } from '@crontide/core'

interface Props {
  value: string
  year: number
  years: number[]
  problems: Problem[]
  reboots: number[]
  onChange: (v: string) => void
  onYear: (y: number) => void
  onLine: (line: number) => void
}

export const CrontabPanel = forwardRef<HTMLTextAreaElement, Props>(function CrontabPanel({ value, year, years, problems, reboots, onChange, onYear, onLine }, ref) {
  const file = useRef<HTMLInputElement>(null)
  const [refused, setRefused] = useState('')
  const read = async (f: File | undefined) => {
    if (!f) return
    if (f.size > INPUT_LIMIT) return setRefused(`${f.name} is over ${INPUT_LIMIT / 1000} KB. Paste only the jobs you want to check.`)
    setRefused('')
    onChange(await f.text())
  }
  return (
    <section
      className="panel p-crontab"
      aria-labelledby="crontab-h"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        void read(e.dataTransfer.files[0])
      }}
    >
      <div className="panel-head">
        <h2 id="crontab-h" className="panel-title">
          Crontab
        </h2>
        <label className="year">
          Year
          <select value={year} onChange={(e) => onYear(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="panel-body">
        <textarea ref={ref} id="crontab-input" className="code-input" aria-label="Crontab" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby="crontab-hint" />
        <p id="crontab-hint" className="hint">
          A <span className="mono">CRON_TZ=</span> line sets the zone for the jobs below it; without one they run in UTC. After a command, <span className="mono"># weight=5 takes=40m</span> says how heavy and how long a job is. Drop a file here or{' '}
          <button type="button" className="link-btn" onClick={() => file.current?.click()}>
            choose one
          </button>
          .
        </p>
        <input ref={file} type="file" hidden onChange={(e) => void read(e.target.files?.[0])} />
        {refused && (
          <p className="form-error" role="alert">
            {refused}
          </p>
        )}
        {reboots.length > 0 && (
          <p className="hint">
            {reboots.length === 1 ? `Line ${reboots[0]} uses` : `Lines ${reboots.join(', ')} use`} <span className="mono">@reboot</span>: that runs at start-up, so there is no year to check.
          </p>
        )}
        {problems.length > 0 && <ProblemList problems={problems} onLine={onLine} />}
      </div>
    </section>
  )
})

export function ProblemList({ problems, onLine }: { problems: Problem[]; onLine: (line: number) => void }) {
  return (
    <ul className="problems" role="status" aria-label="Problems reading the crontab">
      {problems.slice(0, 8).map((p, i) => (
        <li key={i}>
          <button type="button" className="line-btn mono" onClick={() => onLine(p.line)}>
            line {p.line}
          </button>
          <span>{p.message}</span>
        </li>
      ))}
      {problems.length > 8 && <li>{problems.length - 8} more.</li>}
    </ul>
  )
}
