import { motion } from '../motion'
import { useState } from 'react'
import { Jelly, JellyCard, Sheet, jellySpring, ThemeToggle } from '../ui'
import { EXAMS, MISTAKES, todayISO, fmt } from '../store'
import { Icon } from '../icons'

const EXAM_C = { 'CAT full mock': '#d9c06a', 'VARC sectional': '#d08f86', 'DILR sectional': '#a99fcb', 'QA sectional': '#7f8fd0', 'CMAT mock': '#83b9bf' }
const blank = () => ({ date: todayISO(), exam: 'CAT full mock', name: '', score: '', max: '', pct: '', s1: '', s2: '', s3: '', weak: '', action: '', lost: {} })

function Spark({ pts, color }) {
  if (pts.length < 2) return null
  const w = 260, h = 70
  const max = 100, min = Math.max(0, Math.min(...pts) - 10)
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * (w - 10) + 5, h - 5 - ((p - min) / (max - min || 1)) * (h - 10)])
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="spark">
      <motion.path d={d} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeOut' }} />
      {xy.map((p, i) => <motion.circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill={color} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...jellySpring, delay: 0.1 * i }} />)}
    </svg>
  )
}

export default function Mocks({ store, theme, toggleTheme }) {
  const [form, setForm] = useState(null)
  const list = Object.values(store.state.mocks).filter((m) => !m.del).sort((a, b) => (a.date < b.date ? 1 : -1))
  const byExam = EXAMS.map((e) => {
    const ms = list.filter((m) => m.exam === e)
    const pc = ms.map((m) => Number(m.pct)).filter((x) => !isNaN(x) && x > 0)
    return { e, n: ms.length, avg: pc.length ? pc.reduce((a, b) => a + b, 0) / pc.length : null, best: pc.length ? Math.max(...pc) : null, series: ms.slice().reverse().map((m) => Number(m.pct)).filter((x) => x > 0) }
  }).filter((x) => x.n)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="page-title">Mocks</h1>
        <div className="head-actions"><Jelly className="add-btn" onClick={() => setForm(blank())}>＋ Add mock</Jelly><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      </div>

      {byExam.length === 0 && (
        <JellyCard className="empty">
          <motion.span className="empty-tile" animate={{ rotate: [-6, 4, -6], y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }}><Icon name="plus" size={26} stroke={2.6} /></motion.span>
          <p>No mocks yet. Your baseline CAT mock is planned for Sunday 13 Dec — use the free official mock on iimcat.ac.in or one of the free mocks in the Kit tab. Log every mock and sectional here to track your percentile trend.</p>
        </JellyCard>
      )}

      <div className="exam-grid">
        {byExam.map((x, i) => (
          <JellyCard key={x.e} i={i} className="exam-card" style={{ '--c': EXAM_C[x.e] }}>
            <div className="exam-name">{x.e}</div>
            <div className="exam-stats"><b>{x.avg != null ? x.avg.toFixed(1) : '–'}</b><span>avg %ile</span><b>{x.best ?? '–'}</b><span>best</span><b>{x.n}</b><span>taken</span></div>
            <Spark pts={x.series} color={EXAM_C[x.e]} />
          </JellyCard>
        ))}
      </div>

      <LossCard list={list} />

      <h2 className="sec-title">All mocks</h2>
      {list.map((m, i) => (
        <JellyCard key={m.id} i={i} className="mock-row" onClick={() => setForm(m)} style={{ '--c': EXAM_C[m.exam] }}>
          <div>
            <div className="mock-title">{m.name || m.exam}</div>
            <div className="muted small">{fmt(m.date)} · {m.exam}{m.weak ? ' · weak: ' + m.weak : ''}</div>
          </div>
          <div className="mock-score">
            {m.pct ? <b>{m.pct}<small>%ile</small></b> : null}
            {m.score ? <span className="muted small">{m.score}{m.max ? '/' + m.max : ''}</span> : null}
          </div>
        </JellyCard>
      ))}

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit mock' : 'Add mock'}>
        {form && (
          <div className="form">
            <label>Exam</label>
            <div className="quick-row wrap">
              {EXAMS.map((e) => <Jelly key={e} className={'pill ' + (form.exam === e ? 'active' : '')} onClick={() => setForm({ ...form, exam: e })}>{e}</Jelly>)}
            </div>
            <div className="two">
              <div><label>Date</label><input type="date" className="input" value={form.date} onChange={set('date')} /></div>
              <div><label>Mock name</label><input className="input" placeholder="e.g. SimCAT 1" value={form.name} onChange={set('name')} /></div>
            </div>
            <div className="three">
              <div><label>Score</label><input className="input" inputMode="decimal" value={form.score} onChange={set('score')} /></div>
              <div><label>Max</label><input className="input" inputMode="decimal" value={form.max} onChange={set('max')} /></div>
              <div><label>Percentile</label><input className="input" inputMode="decimal" value={form.pct} onChange={set('pct')} /></div>
            </div>
            <div className="three">
              <div><label>VARC</label><input className="input" value={form.s1} onChange={set('s1')} /></div>
              <div><label>DILR</label><input className="input" value={form.s2} onChange={set('s2')} /></div>
              <div><label>QA</label><input className="input" value={form.s3} onChange={set('s3')} /></div>
            </div>
            <label>Marks lost, by reason (CAT: +3 right, −1 wrong MCQ; count 3 per missed question)</label>
            <div className="three">
              {MISTAKES.map((mk) => (
                <div key={mk.k}><label className="small">{mk.label}</label>
                  <input className="input" inputMode="decimal" value={form.lost?.[mk.k] ?? ''} onChange={(e) => setForm({ ...form, lost: { ...(form.lost || {}), [mk.k]: e.target.value } })} /></div>
              ))}
            </div>
            <label>Weak areas</label><input className="input" value={form.weak} onChange={set('weak')} />
            <label>Action for next week</label><textarea className="notes" rows={2} value={form.action} onChange={set('action')} />
            <div className="quick-row">
              <Jelly className="primary" onClick={() => { store.saveMock(form); setForm(null) }}>Save</Jelly>
              {form.id && <Jelly className="danger" onClick={() => { store.deleteMock(form.id); setForm(null) }}>Delete</Jelly>}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

function LossCard({ list }) {
  const recent = list.filter((m) => m.lost && Object.values(m.lost).some((v) => Number(v) > 0)).slice(0, 5)
  if (!recent.length) return (
    <JellyCard className="block">
      <h3>Where your marks go</h3>
      <p className="muted small">After each mock, enter the marks you lost for each reason. This card then shows your biggest leak across the last 5 mocks and what to do about it. This is the part of mock analysis paid courses charge for.</p>
    </JellyCard>
  )
  const tot = Object.fromEntries(MISTAKES.map((m) => [m.k, recent.reduce((a, x) => a + (Number(x.lost?.[m.k]) || 0), 0)]))
  const max = Math.max(1, ...Object.values(tot))
  const top = MISTAKES.slice().sort((a, b) => tot[b.k] - tot[a.k])[0]
  return (
    <JellyCard className="block">
      <h3>Where your marks go <span className="muted small">last {recent.length} mock{recent.length > 1 ? 's' : ''}</span></h3>
      {MISTAKES.map((m) => (
        <div key={m.k}>
          <div className="loss-row"><span>{m.label}</span><div className="hbar-track"><div className="hbar-fill" style={{ width: `${(tot[m.k] / max) * 100}%`, background: m.k === top.k ? '#d08f86' : '#a99fcb' }} /></div><b>{tot[m.k]}</b></div>
        </div>
      ))}
      <p className="small"><b>Biggest leak: {top.label}.</b> {top.fix}.</p>
    </JellyCard>
  )
}
