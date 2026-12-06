import { motion } from 'framer-motion'
import { useState } from 'react'
import { Jelly, JellyCard, Sheet, jellySpring } from '../ui'
import { EXAMS, todayISO, fmt } from '../store'
import { Icon } from '../icons'

const EXAM_C = { CAT: '#d08f86', 'IBPS PO Pre': '#7f8fd0', 'IBPS PO Mains': '#a99fcb', 'RRB PO Pre': '#86bfa1', 'RRB PO Mains': '#a9c27f', Sectional: '#d9c06a' }
const blank = () => ({ date: todayISO(), exam: 'CAT', name: '', score: '', max: '', pct: '', s1: '', s2: '', s3: '', weak: '', action: '' })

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

export default function Mocks({ store }) {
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
        <Jelly className="add-btn" onClick={() => setForm(blank())}>＋ Add mock</Jelly>
      </div>

      {byExam.length === 0 && (
        <JellyCard className="empty">
          <motion.span className="empty-tile" animate={{ rotate: [-6, 4, -6], y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }}><Icon name="plus" size={26} stroke={2.6} /></motion.span>
          <p>No mocks yet. Your first CAT mock is planned for the last Sunday of December, and an IBPS PO prelims mock on the second Sunday.</p>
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
              <div><label>{form.exam === 'CAT' ? 'VARC' : 'English'}</label><input className="input" value={form.s1} onChange={set('s1')} /></div>
              <div><label>{form.exam === 'CAT' ? 'DILR' : 'Reasoning'}</label><input className="input" value={form.s2} onChange={set('s2')} /></div>
              <div><label>{form.exam === 'CAT' ? 'QA' : 'Quant'}</label><input className="input" value={form.s3} onChange={set('s3')} /></div>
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
