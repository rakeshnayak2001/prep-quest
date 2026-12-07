import { motion, AnimatePresence } from '../motion'
import { useState } from 'react'
import { Jelly, JellyCard, jellySpring, ThemeToggle } from '../ui'
import { PLAN, FIRST_DAY, LAST_DAY, iso, parseISO, dayStatus, totalH, todayISO } from '../store'

const COLORS = { met: '#86bfa1', short: '#cfa074', missed: '#d08f86', today: '#d9c06a', future: 'var(--track)' }

export default function Calendar({ store, openDay, theme, toggleTheme }) {
  const t = parseISO(todayISO())
  const [ym, setYm] = useState([t.getFullYear(), t.getMonth()])
  const [dir, setDir] = useState(1)
  const first = new Date(ym[0], ym[1], 1)
  const startPad = (first.getDay() + 6) % 7
  const daysIn = new Date(ym[0], ym[1] + 1, 0).getDate()
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: daysIn }, (_, i) => iso(new Date(ym[0], ym[1], i + 1)))]
  const move = (n) => { setDir(n); setYm(([y, m]) => { const d = new Date(y, m + n, 1); return [d.getFullYear(), d.getMonth()] }) }
  const inMonth = cells.filter((c) => c && PLAN.days[c])
  const counts = { met: 0, short: 0, missed: 0 }
  let hrs = 0
  inMonth.forEach((d) => { const s = dayStatus(store, d); if (counts[s] !== undefined) counts[s]++; hrs += totalH(store.day(d)) })

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Calendar</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <div className="month-nav">
        <Jelly className="icon-btn" onClick={() => move(-1)}>‹</Jelly>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.h2 key={ym.join('-')} initial={{ x: 30 * dir, opacity: 0, scaleX: 1.2 }} animate={{ x: 0, opacity: 1, scaleX: 1 }} exit={{ x: -30 * dir, opacity: 0 }} transition={jellySpring}>
            {first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </motion.h2>
        </AnimatePresence>
        <Jelly className="icon-btn" onClick={() => move(1)}>›</Jelly>
      </div>
      <div className="stats-row">
        <div className="stat-mini"><b style={{ color: COLORS.met }}>{counts.met}</b><span>met</span></div>
        <div className="stat-mini"><b style={{ color: COLORS.short }}>{counts.short}</b><span>short</span></div>
        <div className="stat-mini"><b style={{ color: COLORS.missed }}>{counts.missed}</b><span>missed</span></div>
        <div className="stat-mini"><b>{hrs.toFixed(1)}</b><span>hours</span></div>
      </div>
      <JellyCard className="cal">
        <div className="cal-grid head">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
        <AnimatePresence mode="wait">
          <motion.div key={ym.join('-')} className="cal-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {cells.map((d, i) => {
              if (!d) return <span key={i} />
              const inPlan = d >= FIRST_DAY && d <= LAST_DAY
              const s = inPlan ? dayStatus(store, d) : 'future'
              const h = totalH(store.day(d))
              return (
                <motion.button key={d} className={'cal-cell ' + s + (inPlan ? '' : ' off')}
                  style={{ '--c': COLORS[s] }}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...jellySpring, delay: i * 0.008 }}
                  whileTap={{ scaleX: 1.25, scaleY: 0.8 }} disabled={!inPlan}
                  onClick={() => openDay(d)}>
                  <span className="cal-d">{parseISO(d).getDate()}</span>
                  {h > 0 && <span className="cal-h">{h % 1 ? h.toFixed(1) : h}h</span>}
                </motion.button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </JellyCard>
      <div className="legend">
        {Object.entries({ met: 'Target met', short: 'Short', missed: 'Missed', today: 'Today' }).map(([k, v]) => (
          <span key={k}><i style={{ background: COLORS[k] }} />{v}</span>
        ))}
      </div>
      <p className="muted center">Tap any day to open and log it.</p>
    </div>
  )
}
