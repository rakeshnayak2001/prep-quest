import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Jelly, JellyCard, Ring, BounceNum, Burst, Stepper, Sheet, LinkChips, jellySpring } from '../ui'
import { Icon, Tile } from '../icons'
import { SUBJECTS, PLAN, EXAM, daysTo, topicsFor, parsePlan, planNote, phaseFor, totalH, todayISO, addDays, fmt, streak, dayStatus, FIRST_DAY, LAST_DAY } from '../store'

const subj = (k) => SUBJECTS.find((s) => s.key === k) || { key: 'extra', color: '#d9c06a', deep: '#d9c06a', label: 'Extra' }

export default function Today({ store, date, setDate }) {
  const today = todayISO()
  const day = store.day(date)
  const target = store.target(date)
  const total = totalH(day)
  const info = PLAN.days[date]
  const items = parsePlan(info?.plan || '')
  const note = planNote(info?.plan || '')
  const phase = phaseFor(date)
  const [burst, setBurst] = useState(false)
  const [tgtOpen, setTgtOpen] = useState(false)
  const prevTotal = useRef(total)
  const st = dayStatus(store, date)

  useEffect(() => {
    if (prevTotal.current < target && total >= target && total > 0) { setBurst(true); setTimeout(() => setBurst(false), 1300) }
    prevTotal.current = total
  }, [total, target])

  const go = (n) => { const d = addDays(date, n); if (d >= FIRST_DAY && d <= LAST_DAY) setDate(d) }
  const isToday = date === today

  return (
    <div className="screen">
      <div className="today-head">
        <Jelly className="icon-btn" onClick={() => go(-1)} aria-label="previous day">‹</Jelly>
        <div className="today-title">
          <motion.div key={date} initial={{ y: -10, opacity: 0, scaleY: 1.3 }} animate={{ y: 0, opacity: 1, scaleY: 1 }} transition={jellySpring}>
            <div className="eyebrow">{isToday ? 'Today' : date < today ? 'Past day' : 'Upcoming'}</div>
            <h1>{fmt(date, { weekday: 'long' })}, <mark>{fmt(date, { day: 'numeric', month: 'short' })}</mark></h1>
          </motion.div>
          <div className="chips">
            {phase && <span className="chip">{phase.name}</span>}
            {daysTo(EXAM.date) > 0 && <span className="chip warm">{daysTo(EXAM.date)} days to CAT</span>}
            <span className="chip flame"><Icon name="flame" size={13} /> {streak(store)} day streak</span>
            {st === 'missed' && <span className="chip bad">Missed</span>}
          </div>
        </div>
        <Jelly className="icon-btn" onClick={() => go(1)} aria-label="next day">›</Jelly>
      </div>
      {!isToday && <Jelly className="link-btn" onClick={() => setDate(today)}>Jump to today</Jelly>}

      <div className="hero">
        <div className="ring-wrap">
          <Ring value={total} max={target} size={150} stroke={12}>
            <div className="ring-num"><BounceNum value={total} /></div>
            <Jelly className="ring-sub" onClick={() => setTgtOpen(true)} title="Change target">of {target} h ✎</Jelly>
          </Ring>
          <Burst show={burst} />
        </div>
        <div className="hero-side">
          <AnimatePresence mode="wait">
            <motion.div key={total >= target ? 'y' : 'n'} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={jellySpring} className={'status-pill ' + (total >= target ? 'good' : '')}>
              {total >= target ? 'Target smashed ✨' : `${Math.max(0, target - total).toFixed(2).replace(/\.?0+$/, '')} h to go`}
            </motion.div>
          </AnimatePresence>
          <div className="mini-bars">
            {SUBJECTS.map((s) => (
              <div key={s.key} className="mini-bar" title={s.label}>
                <motion.div className="mini-fill" style={{ background: s.color }} animate={{ height: `${Math.min(100, ((day.h?.[s.key] || 0) / Math.max(target, 1)) * 100 * 2.2)}%` }} transition={jellySpring} />
                <span>{s.short}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section>
        <h2 className="sec-title">Plan for the day {note && <span className="chip warm">{note}</span>}</h2>
        <div className="plan-list">
          {items.map((it, i) => {
            const s = subj(it.subject)
            const done = !!day.done?.[it.i]
            return (
              <JellyCard key={date + i} i={i} className={'plan-card ' + (done ? 'done' : '')} style={{ '--c': s.color, '--d': s.deep }}
                onClick={() => store.setDay(date, { done: { ...(day.done || {}), [it.i]: !done } })}>
                <motion.span className="plan-tile" style={{ background: done ? '#e6e2da' : s.color }}
                  animate={done ? { rotate: [0, -10, 6, 0], scale: [1, 1.18, 0.94, 1] } : { rotate: -4, scale: 1 }}
                  whileHover={{ rotate: 4, scale: 1.08 }} transition={{ duration: 0.45 }}>
                  <Icon name={done ? 'check' : it.subject} size={20} stroke={done ? 3 : 2.2} />
                </motion.span>
                <div className="plan-body">
                  <div className="plan-label">{it.star && '★ '}{it.label}</div>
                  <div className="plan-text">{it.body}</div>
                  {topicsFor(it.body).map((tp) => <LinkChips key={tp.id} topic={tp} />)}
                  {it.prog && (
                    <div className="prog">
                      <motion.div className="prog-fill" initial={{ width: 0 }} animate={{ width: `${(it.prog[0] / it.prog[1]) * 100}%` }} transition={{ ...jellySpring, delay: 0.2 + i * 0.05 }} />
                      <span>Day {it.prog[0]} of {it.prog[1]}</span>
                    </div>
                  )}
                </div>
              </JellyCard>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="sec-title">Log hours</h2>
        <div className="log-grid">
          {SUBJECTS.map((s, i) => (
            <JellyCard key={s.key} i={i} className="log-card" style={{ '--c': s.color }}>
              <div className="log-label"><Tile name={s.key} color={s.color} size={30} icon={16} />{s.label}</div>
              <Stepper value={Number(day.h?.[s.key] || 0)} color={s.color} onChange={(v) => store.setDay(date, { h: { [s.key]: v } })} />
            </JellyCard>
          ))}
        </div>
        <div className="row-gap">
          <Jelly className={'toggle ' + (day.rc ? 'on' : '')} onClick={() => store.setDay(date, { rc: !day.rc })}>
            <motion.span className="knob" layout transition={jellySpring} />
            <span>RC passage done</span>
          </Jelly>
        </div>
        <textarea className="notes" placeholder="What I actually covered · mistakes to revisit…" value={day.covered || ''}
          onChange={(e) => store.setDay(date, { covered: e.target.value })} rows={3} />
      </section>

      <section>
        <h2 className="sec-title">Next 7 days</h2>
        <div className="h-scroll">
          {Array.from({ length: 7 }, (_, k) => addDays(date, k + 1)).filter((d) => PLAN.days[d]).map((d, i) => (
            <JellyCard key={d} i={i} className="next-card" onClick={() => setDate(d)}>
              <div className="next-date">{fmt(d)}</div>
              <div className="next-tgt">{store.target(d)} h</div>
              <div className="next-plan">{parsePlan(PLAN.days[d].plan).slice(0, 3).map((p) => <div key={p.i} className="next-line"><span style={{ background: subj(p.subject).color }} />{p.body.slice(0, 42)}</div>)}</div>
            </JellyCard>
          ))}
        </div>
      </section>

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
