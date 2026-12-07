import { motion } from '../motion'
import { useRef, useState } from 'react'
import { Jelly, JellyCard, BounceNum, jellySpring, ThemeToggle } from '../ui'
import { PLAN, SUBJECTS, EXAM, daysTo, todayISO, totalH, streak, dayStatus, phaseFor, prettyKey, fmt } from '../store'

const TARGETS = [
  ['85–90', 'IIM Sambalpur and other newer IIMs (OBC-NCL minimum 75, calls usually higher) · IIT Madras (OBC ~75–85)'],
  ['90–92', 'IIT Delhi (OBC ~81–89+) · XIM Bhubaneswar (~89–92, no OBC relaxation)'],
  ['93–95', 'IIT Bombay (OBC ~90–94) · IIT Kharagpur'],
  ['97+', 'Older IIMs and IIM A/B/C (calls go well above the minimums)'],
]

export default function Stats({ store, theme, toggleTheme }) {
  const today = todayISO()
  const days = Object.keys(PLAN.days).filter((d) => d <= today)
  let target = 0, actual = 0, met = 0, missed = 0, rc = 0
  const bySub = Object.fromEntries(SUBJECTS.map((s) => [s.key, 0]))
  days.forEach((d) => {
    const day = store.day(d)
    target += store.target(d); actual += totalH(day)
    const st = dayStatus(store, d); if (st === 'met') met++; if (st === 'missed') missed++
    if (day.rc) rc++
    SUBJECTS.forEach((s) => (bySub[s.key] += Number(day.h?.[s.key] || 0)))
  })
  const maxSub = Math.max(1, ...Object.values(bySub))
  const secs = {}
  PLAN.topics.forEach((t) => { const s = (secs[t.section] = secs[t.section] || { n: 0, d: 0 }); s.n++; if (['Done', 'Revised'].includes(store.topic(t.id).status)) s.d++ })
  const mocks = Object.values(store.state.mocks).filter((m) => !m.del && Number(m.pct) > 0)
  const avg = (e) => { const x = mocks.filter((m) => m.exam === e).map((m) => +m.pct); return x.length ? (x.reduce((a, b) => a + b, 0) / x.length).toFixed(1) : '–' }
  const best = (e) => { const x = mocks.filter((m) => m.exam === e).map((m) => +m.pct); return x.length ? Math.max(...x).toFixed(1) : '–' }
  const cur = phaseFor(today)

  const tiles = [
    { l: 'Adherence', v: target ? (actual / target) * 100 : 0, d: 0, s: '%', c: '#d9c06a' },
    { l: 'Hours studied', v: actual, d: 1, s: '', c: '#7f8fd0' },
    { l: 'Day streak', v: streak(store), d: 0, s: '', c: '#cfa074' },
    { l: 'Days missed', v: missed, d: 0, s: '', c: '#d08f86' },
    { l: 'Targets met', v: met, d: 0, s: '', c: '#86bfa1' },
    { l: 'RC days', v: rc, d: 0, s: '', c: '#d08f86' },
  ]

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Stats</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <div className="tile-grid">
        {tiles.map((t, i) => (
          <JellyCard key={t.l} i={i} className="tile" style={{ '--c': t.c }}>
            <div className="tile-v"><BounceNum value={t.v} decimals={t.d} suffix={t.s} /></div>
            <div className="tile-l"><span style={{ background: t.c }} />{t.l}</div>
          </JellyCard>
        ))}
      </div>

      <div className="stats-grid">
      <JellyCard className="block">
        <h3>Hours by subject</h3>
        {SUBJECTS.map((s, i) => (
          <div key={s.key} className="hbar">
            <span>{s.label}</span>
            <div className="hbar-track"><motion.div className="hbar-fill" style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: `${(bySub[s.key] / maxSub) * 100}%` }} transition={{ ...jellySpring, delay: i * 0.06 }} /></div>
            <b>{bySub[s.key].toFixed(1)}</b>
          </div>
        ))}
      </JellyCard>

      <JellyCard className="block">
        <h3>Syllabus by section</h3>
        {Object.entries(secs).map(([k, v], i) => (
          <div key={k} className="hbar">
            <span>{k}</span>
            <div className="hbar-track"><motion.div className="hbar-fill grad" initial={{ width: 0 }} animate={{ width: `${(v.d / v.n) * 100}%` }} transition={{ ...jellySpring, delay: i * 0.04 }} /></div>
            <b>{v.d}/{v.n}</b>
          </div>
        ))}
      </JellyCard>

      <JellyCard className="block">
        <h3>Road map</h3>
        <div className="timeline">
          {PLAN.phases.map((p, i) => {
            const active = cur && cur.name === p.name
            return (
              <motion.div key={p.name} className={'tl-item ' + (active ? 'active' : '') + (p.end < today ? ' past' : '')}
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ ...jellySpring, delay: i * 0.07 }}>
                <motion.span className="tl-dot" animate={active ? { scale: [1, 1.4, 1] } : {}} transition={{ repeat: Infinity, duration: 1.6 }} />
                <div>
                  <div className="tl-name">{p.name} <span className="muted small">{fmt(p.start, { day: 'numeric', month: 'short' })} – {fmt(p.end, { day: 'numeric', month: 'short', year: '2-digit' })}</span></div>
                  <div className="muted small">{p.milestone}</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </JellyCard>

      <JellyCard className="block">
        <h3>CAT percentile targets</h3>
        <div className="mock-avgs">
          <div><b>{avg('CAT full mock')}</b><span>Avg mock %ile</span></div>
          <div><b>{best('CAT full mock')}</b><span>Best mock %ile</span></div>
          <div><b>{Math.max(0, daysTo(EXAM.date))}</b><span>Days to CAT</span></div>
        </div>
        <div className="targets">
          {TARGETS.map(([p, who]) => {
            const b = Number(best('CAT full mock')) || 0
            const hit = b >= Number(p.split(/[–+]/)[0])
            return (
              <div key={p} className={'target-row ' + (hit ? 'hit' : '')}>
                <b>{p}</b><span>{who}</span>{hit && <em>✓</em>}
              </div>
            )
          })}
        </div>
        <p className="muted small">Realistic OBC-NCL call ranges from Dec 2026 cutoff data (coaching and aggregator sites; they vary). Your goal is 95+. Judge yourself by your average mock percentile in Oct–Nov, not one good mock.</p>
      </JellyCard>

      <SyncCard store={store} />
      </div>
    </div>
  )
}

function SyncCard({ store }) {
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const fileRef = useRef()
  const st = store.sync.status
  const label = { ok: 'Synced', syncing: 'Syncing…', off: 'Sync not set up on server', offline: 'Offline — saved on this device', idle: 'Connecting…' }[st]
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(store.state, null, 1)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `prep-quest-backup-${todayISO()}.json`; a.click()
  }
  const importJSON = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    f.text().then((t) => { try { store.importState(JSON.parse(t)) } catch { alert('Not a valid backup file') } })
  }
  return (
    <JellyCard className="block" >
      <h3>Sync & backup</h3>
      <div className="sync-status"><motion.span className={'sync-dot ' + st} animate={st === 'syncing' ? { scale: [1, 1.5, 1] } : {}} transition={{ repeat: Infinity, duration: 0.8 }} />{label}{store.sync.at ? ` · ${new Date(store.sync.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : ''}</div>
      <label>Your sync code</label>
      <div className="code-row">
        <code>{prettyKey(store.syncKey)}</code>
        <Jelly className="pill" onClick={() => { navigator.clipboard?.writeText(store.syncKey); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? 'Copied!' : 'Copy'}</Jelly>
      </div>
      <p className="muted small">On your other device, paste this code below to link it. Keep it private — anyone with the code can see your log.</p>
      <div className="code-row">
        <input className="input" placeholder="Paste code from other device" value={code} onChange={(e) => setCode(e.target.value)} />
        <Jelly className="primary" disabled={code.replace(/[^a-z0-9]/gi, '').length < 16} onClick={() => { store.setSyncKey(code); setCode('') }}>Link</Jelly>
      </div>
      <div className="quick-row wrap">
        <Jelly className="pill" onClick={store.syncNow}>Sync now</Jelly>
        <Jelly className="pill" onClick={exportJSON}>Export backup</Jelly>
        <Jelly className="pill" onClick={() => fileRef.current.click()}>Import backup</Jelly>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJSON} />
      </div>
    </JellyCard>
  )
}
