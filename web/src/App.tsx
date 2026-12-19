import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, fromFragment } from '@crontide/core'
import { CrontabPanel, ProblemList } from './components/CrontabPanel.tsx'
import { Lights } from './components/Lights.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { Crowds, Findings, VerdictBand } from './components/Readings.tsx'
import { scrollToElement, startYear } from './lib/view.ts'

const FIRST = EXAMPLES[0]!
const THIS_YEAR = new Date().getUTCFullYear()

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const shared = location.hash.startsWith('#k=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const [text, setText] = useState(EXAMPLES.find((e) => e.id === startId)?.text ?? '')
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [year, setYear] = useState(() => startYear(new Date()))
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const menuButton = useRef<HTMLButtonElement>(null)
  const tabsRef = useRef<HTMLElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)

  const deferred = useDeferredValue(text)
  const report = useMemo(() => analyze(deferred, year), [deferred, year])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((v) => {
      if (!v) return setLoadError('This link could not be read. It may have been cut short when it was copied.')
      setText(v.text)
      if (v.year) setYear(v.year)
    })
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const years = [...new Set([THIS_YEAR, THIS_YEAR + 1, THIS_YEAR + 2, year])].sort()
  const inputs = useMemo(() => ({ text: deferred, year }), [deferred, year])

  const edit = (v: string) => {
    setText(v)
    setExampleId(null)
    setLit(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setText(e.text)
    setExampleId(id)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const cite = useCallback((n: number) => {
    setLit(n)
    requestAnimationFrame(() => {
      const el = document.getElementById(`finding-${n}`)
      el?.focus({ preventScroll: true })
      scrollToElement(el, 'center')
    })
  }, [])

  const goToLine = (line: number) => {
    const el = editor.current
    if (!el) return
    const lines = el.value.split('\n')
    const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0)
    el.focus({ preventScroll: true })
    el.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0))
    el.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(el).lineHeight))
    scrollToElement(el, 'center')
  }

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    scrollToElement(tabsRef.current, 'start')
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.verdict !== 'empty'

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Crontide home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 4V20M9.5 4V20M20.5 4V20" stroke="currentColor" strokeWidth="2.4" />
            <path d="M15 4V20" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.4 2" />
          </svg>
          Crontide
        </a>
        <p className="tagline">A year of your cron jobs, checked</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button ref={menuButton} type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" 
                onKeyDown={(e) => {
                  if (e.key !== 'Escape') return
                  setMenu(false)
                  menuButton.current?.focus()
                }}
              >
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <CrontabPanel ref={editor} value={text} year={year} years={years} problems={has ? report.problems : []} reboots={report.reboots} onChange={edit} onYear={setYear} onLine={goToLine} />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Made-up example: {example.story}
            </p>
          )}
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div
                className="tablist"
                role="tablist"
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
                  const t = tab === 'share' ? 'explain' : 'share'
                  setTab(t)
                  document.getElementById(`tab-${t}`)?.focus()
                }}
              >
                {(['share', 'explain'] as const).map((t) => (
                  <button key={t} id={`tab-${t}`} type="button" role="tab" aria-selected={tab === t} aria-controls="tab-panel" tabIndex={tab === t ? 0 : -1} className={tab === t ? 'is-on' : ''} onClick={() => setTab(t)}>
                    {t === 'share' ? 'Share' : 'Explain'}
                  </button>
                ))}
              </div>
              <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                {tab === 'share' ? <SharePanel inputs={inputs} /> : <ExplainPanel report={report} onFinding={cite} />}
              </div>
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            report.problems.length ? (
              <section className="panel empty-state" aria-labelledby="problems-h">
                <h2 id="problems-h">
                  The crontab has {report.problems.length} {report.problems.length === 1 ? 'problem' : 'problems'}
                </h2>
                <ProblemList problems={report.problems} onLine={goToLine} />
              </section>
            ) : (
              <section className="panel empty-state">
                <h2>Paste a crontab</h2>
                <p>Crontide lays out a year of runs for every job and shows the ones that will not happen when you expect.</p>
                <p>
                  <button type="button" className="btn btn-ink" onClick={() => openExample(FIRST.id)}>
                    Open the server example
                  </button>
                </p>
              </section>
            )
          ) : (
            <>
              <VerdictBand report={report} />
              <Lights report={report} onFinding={cite} onLine={goToLine} />
              <Crowds report={report} />
              <Findings report={report} lit={lit} onLine={goToLine} />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Crontide reads schedules the way Vixie cron does and takes clock changes from your browser's time zone data. It never runs a command. Your crontab stays in this tab unless you share or explain.</p>
      </footer>
    </div>
  )
}
