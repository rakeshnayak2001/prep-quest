import { useState } from 'react'
import { Jelly, JellyCard, Ring, Stepper, Sheet, LinkChips, ThemeToggle } from '../ui'
import { Icon, Tile } from '../icons'
import { SUBJECTS, PLAN, EXAM, EXAM2, daysTo, topicsFor, parsePlan, planNote, phaseFor, totalH, todayISO, addDays, fmt, streak, dayStatus, FIRST_DAY, LAST_DAY, revisionDue } from '../store'

const subj = (k) => SUBJECTS.find((s) => s.key === k) || { key: 'extra', color: '#d9c06a', label: 'Extra' }

export default function Today({ store, date, setDate, theme, toggleTheme }) {
  const today = todayISO()
  const day = store.day(date)
  const target = store.target(date)
  const total = totalH(day)
  const info = PLAN.days[date]
  const items = parsePlan(info?.plan || '')
  const note = planNote(info?.plan || '')
  const phase = phaseFor(date)
  const [tgtOpen, setTgtOpen] = useState(false)
  const st = dayStatus(store, date)
  const go = (n) => { const d = addDays(date, n); if (d >= FIRST_DAY && d <= LAST_DAY) setDate(d) }
  const isToday = date === today
  const left = Math.max(0, target - total)
  const dueRev = isToday ? revisionDue(store, today) : []

  return (
    <div className="screen">
      <header className="today-head">
        <div className="today-title">
          <div className="eyebrow">{isToday ? 'Today' : date < today ? 'Past day' : 'Upcoming'}</div>
          <h1>{fmt(date, { weekday: 'long' })}, <mark>{fmt(date, { day: 'numeric', month: 'short' })}</mark></h1>
        </div>
        <div className="head-actions">
          <button className="icon-btn press" onClick={() => go(-1)} disabled={date <= FIRST_DAY} aria-label="previous day">‹</button>
          <button className="icon-btn press" onClick={() => go(1)} disabled={date >= LAST_DAY} aria-label="next day">›</button>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
        </div>
      </header>
      <div className="chips">
        {phase && <span className="chip">{phase.name}</span>}
        {EXAM2 && daysTo(EXAM2.date) >= 0 && <span className="chip warm">{daysTo(EXAM2.date) === 0 ? 'CMAT today' : daysTo(EXAM2.date) + ' days to CMAT'}</span>}
        {daysTo(EXAM.date) > 0 && <span className="chip warm">{daysTo(EXAM.date)} days to CAT</span>}
        <span className="chip">Goal: 95+ %ile</span>
        <span className="chip flame"><Icon name="flame" size={13} /> {streak(store)} day streak</span>
        {st === 'missed' && <span className="chip bad">Missed</span>}
        {!isToday && <button className="chip link press" onClick={() => setDate(today)}>Back to today →</button>}
      </div>

      <div className="today-grid">
        <div className="hero area-hero">
          <Ring value={total} max={target} size={132} stroke={11}>
            <div className="ring-num">{total.toFixed(1)}</div>
            <button className="ring-sub press" onClick={() => setTgtOpen(true)} title="Change target">of {target} h ✎</button>
          </Ring>
          <div className="hero-side">
            <div className={'status-pill ' + (total >= target && target > 0 ? 'good' : '')}>
              {total >= target && target > 0 ? 'Target done ✓' : `${left % 1 ? left.toFixed(2).replace(/0$/, '') : left} h to go`}
            </div>
            <div className="mini-bars">
              {SUBJECTS.map((s) => (
                <div key={s.key} className="mini-bar" title={s.label}>
                  <div className="mini-fill" style={{ background: s.color, height: `${Math.min(100, ((day.h?.[s.key] || 0) / Math.max(target, 1)) * 220)}%` }} />
                  <span>{s.short}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="area-plan">
          <h2 className="sec-title">Plan for the day {note && <span className="chip warm">{note}</span>}</h2>
          {dueRev.length > 0 && (
            <div className="card rev-card">
              <div className="rev-head"><b>Revision due</b><span className="muted small">Spaced revision: day 3, day 10, day 30 after you finish a topic</span></div>
              {dueRev.slice(0, 6).map((r) => (
                <div key={r.topic.id} className="rev-row">
                  <div>
                    <div className="topic-name">{r.topic.topic}</div>
                    <div className="muted small">Revision {r.n} of 3{r.late > 0 ? ` · ${r.late} day${r.late > 1 ? 's' : ''} late` : ''} · 10 mixed questions, timed</div>
                    <LinkChips topic={r.topic} compact />
                  </div>
                  <Jelly className="pill" onClick={() => store.markRevised(r.topic.id)}>Revised ✓</Jelly>
                </div>
              ))}
              {dueRev.length > 6 && <div className="muted small">+{dueRev.length - 6} more — clear these on Wednesday</div>}
            </div>
          )}
          <div className="plan-list">
            {items.map((it, i) => {
              const s = subj(it.subject)
              const done = !!day.done?.[it.i]
              return (
                <JellyCard key={date + i} className={'plan-card ' + (done ? 'done' : '')} style={{ '--c': s.color }}
                  onClick={() => store.setDay(date, { done: { ...(day.done || {}), [it.i]: !done } })}>
                  <span className={'plan-tile' + (done ? ' is-done' : '')} style={done ? undefined : { background: s.color }}>
                    <Icon name={done ? 'check' : it.subject} size={20} stroke={done ? 3 : 2.2} />
                  </span>
                  <div className="plan-body">
                    <div className="plan-label">{it.star && '★ '}{it.label}</div>
                    <div className="plan-text">{it.body}</div>
                    {topicsFor(it.body).map((tp) => <LinkChips key={tp.id} topic={tp} />)}
                    {it.prog && (
                      <div className="prog">
                        <div className="prog-fill" style={{ width: `${(it.prog[0] / it.prog[1]) * 100}%` }} />
                        <span>Day {it.prog[0]} of {it.prog[1]}</span>
                      </div>
                    )}
                  </div>
                </JellyCard>
              )
            })}
          </div>
        </section>

        <section className="area-log">
          <h2 className="sec-title">Log hours</h2>
          <div className="log-grid">
            {SUBJECTS.map((s) => (
              <div key={s.key} className="card log-card">
                <div className="log-label"><Tile name={s.key} color={s.color} size={30} icon={16} />{s.label}</div>
                <Stepper value={Number(day.h?.[s.key] || 0)} color={s.color} onChange={(v) => store.setDay(date, { h: { [s.key]: v } })} />
              </div>
            ))}
          </div>
          <div className="row-gap">
            <button className={'toggle press ' + (day.rc ? 'on' : '')} onClick={() => store.setDay(date, { rc: !day.rc })}>
              <span className="knob" />
              <span>RC passage done</span>
            </button>
          </div>
          <textarea className="notes" placeholder="What I actually covered · mistakes to revisit…" value={day.covered || ''}
            onChange={(e) => store.setDay(date, { covered: e.target.value })} rows={3} />
        </section>

        <section className="area-next">
          <h2 className="sec-title">Next 7 days</h2>
          <div className="h-scroll">
            {Array.from({ length: 7 }, (_, k) => addDays(date, k + 1)).filter((d) => PLAN.days[d]).map((d) => (
              <JellyCard key={d} className="next-card" onClick={() => { setDate(d); window.scrollTo(0, 0) }}>
                <div className="next-date">{fmt(d)}</div>
                <div className="next-tgt">{store.target(d)} h</div>
                <div className="next-plan">{parsePlan(PLAN.days[d].plan).slice(0, 3).map((p) => <div key={p.i} className="next-line"><span style={{ background: subj(p.subject).color }} />{p.body.slice(0, 46)}</div>)}</div>
              </JellyCard>
            ))}
          </div>
        </section>
      </div>

      <Sheet open={tgtOpen} onClose={() => setTgtOpen(false)} title="Target hours for this day">
        <p className="muted">Default is 3 h on weekdays and 6 h on weekends.</p>
        <Stepper value={target} step={0.5} color="#d9c06a" onChange={(v) => store.setTarget(date, v)} />
        <div className="quick-row">
          {[2, 3, 4, 6].map((v) => <Jelly key={v} className={'pill ' + (v === target ? 'active' : '')} onClick={() => store.setTarget(date, v)}>{v} h</Jelly>)}
        </div>
      </Sheet>
    </div>
  )
}
