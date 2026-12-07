import { motion, AnimatePresence } from '../motion'
import { useMemo, useState } from 'react'
import { Jelly, JellyCard, Sheet, Stepper, LinkChips, jellySpring, ThemeToggle } from '../ui'
import { PLAN, STATUSES } from '../store'

const STATUS_C = { 'Not started': 'var(--track)', 'In progress': '#d9c06a', Done: '#86bfa1', Revised: '#83b9bf' }
const EXAM_C = { Both: '#d9c06a', Bank: '#83b9bf', CAT: '#d08f86' }

export default function Syllabus({ store, theme, toggleTheme }) {
  const [filter, setFilter] = useState('All')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [collapsed, setCollapsed] = useState({})

  const groups = useMemo(() => {
    const g = {}
    PLAN.topics.forEach((t) => {
      if (filter !== 'All' && !t.section.startsWith(filter)) return
      if (q && !t.topic.toLowerCase().includes(q.toLowerCase())) return
      ;(g[t.section] = g[t.section] || []).push(t)
    })
    return g
  }, [filter, q])

  const all = PLAN.topics
  const doneAll = all.filter((t) => ['Done', 'Revised'].includes(store.topic(t.id).status)).length
  const cur = open ? PLAN.topics.find((t) => t.id === open) : null
  const curS = cur ? store.topic(cur.id) : null

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Syllabus</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <JellyCard className="overall">
        <div className="overall-top"><b>{doneAll}</b> / {all.length} topics done</div>
        <div className="prog big"><motion.div className="prog-fill" animate={{ width: `${(doneAll / all.length) * 100}%` }} transition={jellySpring} /></div>
      </JellyCard>
      <div className="filters">
        {['All', 'QA', 'DILR', 'VARC', 'CMAT', 'Mocks', 'GDPI'].map((f) => (
          <Jelly key={f} className={'pill ' + (filter === f ? 'active' : '')} onClick={() => setFilter(f)}>
            {filter === f && <motion.span layoutId="filterBlob" className="pill-blob" transition={jellySpring} />}
            <span className="pill-txt">{f}</span>
          </Jelly>
        ))}
      </div>
      <input className="search" placeholder="Search topic…" value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="sec-grid">
      {Object.entries(groups).map(([sec, topics], gi) => {
        const done = topics.filter((t) => ['Done', 'Revised'].includes(store.topic(t.id).status)).length
        const isC = collapsed[sec]
        return (
          <JellyCard key={sec} i={gi} className="sec-card" layout>
            <div className="sec-head" onClick={() => setCollapsed((c) => ({ ...c, [sec]: !c[sec] }))}>
              <div>
                <div className="sec-name">{sec}</div>
                <div className="muted small">{done}/{topics.length} done · <span style={{ color: 'var(--warn)' }}>{topics[0].phase}</span></div>
              </div>
              <motion.span animate={{ rotate: isC ? -90 : 0 }} transition={jellySpring} className="chev">▾</motion.span>
            </div>
            <div className="prog"><motion.div className="prog-fill" animate={{ width: `${(done / topics.length) * 100}%` }} transition={jellySpring} /></div>
            <AnimatePresence initial={false}>
              {!isC && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} style={{ overflow: 'hidden' }}>
                  {topics.map((t) => {
                    const s = store.topic(t.id)
                    const idx = STATUSES.indexOf(s.status)
                    return (
                      <div key={t.id} className="topic-row">
                        <div className="topic-main" onClick={() => setOpen(t.id)}>
                          <div className="topic-name">{t.topic}</div>
                          <LinkChips topic={t} compact />
                          <div className="stars small">{'★'.repeat(s.conf || 0)}<span className="dim">{'★'.repeat(5 - (s.conf || 0))}</span>{s.qs ? ` · ${s.qs} Qs` : ''}{s.acc ? ` · ${s.acc}%` : ''}</div>
                        </div>
                        <Jelly className="status-pill sm" style={{ background: STATUS_C[s.status], color: idx === 0 ? 'var(--muted)' : '#111' }}
                          onClick={() => store.setTopic(t.id, { status: STATUSES[(idx + 1) % STATUSES.length] })}>
                          <motion.span key={s.status} initial={{ scaleY: 0.4 }} animate={{ scaleY: 1 }} transition={jellySpring} style={{ display: 'inline-block' }}>{s.status}</motion.span>
                        </Jelly>
                      </div>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </JellyCard>
        )
      })}

      </div>
      <Sheet open={!!cur} onClose={() => setOpen(null)} title={cur?.topic}>
        {cur && (
          <div className="form">
            <div className="muted small">{cur.section} · {cur.phase} · ~{cur.hours} h planned</div>
            <label>Learn & practise</label>
            <LinkChips topic={cur} />
            <label>Status</label>
            <div className="quick-row wrap">
              {STATUSES.map((st) => (
                <Jelly key={st} className={'pill ' + (curS.status === st ? 'active' : '')} onClick={() => store.setTopic(cur.id, { status: st })}>{st}</Jelly>
              ))}
            </div>
            <label>Confidence</label>
            <div className="quick-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <motion.button key={n} className="star-btn" whileTap={{ scale: 1.5, rotate: 20 }} transition={jellySpring}
                  style={{ color: n <= (curS.conf || 0) ? '#d9c06a' : 'var(--line-2)' }}
                  onClick={() => store.setTopic(cur.id, { conf: n })}>★</motion.button>
              ))}
            </div>
            <label>Questions practiced</label>
            <Stepper value={Number(curS.qs || 0)} step={5} color="#d9c06a" onChange={(v) => store.setTopic(cur.id, { qs: v })} />
            <label>Accuracy %</label>
            <input type="number" inputMode="numeric" className="input" value={curS.acc ?? ''} placeholder="e.g. 78" onChange={(e) => store.setTopic(cur.id, { acc: e.target.value })} />
            <label>Notes / formulas</label>
            <textarea className="notes" rows={3} value={curS.notes || ''} onChange={(e) => store.setTopic(cur.id, { notes: e.target.value })} />
          </div>
        )}
      </Sheet>
    </div>
  )
}
