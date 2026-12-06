import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { useStore, todayISO, FIRST_DAY, LAST_DAY } from './store'
import { Blobs, jellySpring } from './ui'
import Today from './screens/Today'
import Calendar from './screens/Calendar'
import Syllabus from './screens/Syllabus'
import Mocks from './screens/Mocks'
import Stats from './screens/Stats'

const I = {
  today: <path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z" />,
  calendar: <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />,
  syllabus: <path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h11M9 8h6" />,
  mocks: <path d="M4 19l5-6 4 3 7-9M15 7h5v5" />,
  stats: <path d="M5 20V10M12 20V4M19 20v-7" />,
}
const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'mocks', label: 'Mocks' },
  { id: 'stats', label: 'Stats' },
]

export default function App() {
  const store = useStore()
  const [tab, setTab] = useState('today')
  const t = todayISO()
  const [date, setDate] = useState(t < FIRST_DAY ? FIRST_DAY : t > LAST_DAY ? LAST_DAY : t)
  const openDay = (d) => { setDate(d); setTab('today') }

  const screen = {
    today: <Today store={store} date={date} setDate={setDate} />,
    calendar: <Calendar store={store} openDay={openDay} />,
    syllabus: <Syllabus store={store} />,
    mocks: <Mocks store={store} />,
    stats: <Stats store={store} />,
  }[tab]

  return (
    <MotionConfig reducedMotion="user">
      <Blobs />
      <div className="shell">
        <nav className="tabbar">
          <div className="brand"><motion.span className="brand-blob" animate={{ borderRadius: ['40% 60% 55% 45%', '60% 40% 45% 55%', '40% 60% 55% 45%'], rotate: [0, 20, 0] }} transition={{ duration: 5, repeat: Infinity }} />Prep Quest</div>
          {TABS.map((tb) => (
            <motion.button key={tb.id} className={'tab ' + (tab === tb.id ? 'active' : '')} onClick={() => setTab(tb.id)}
              whileTap={{ scaleX: 1.2, scaleY: 0.82 }} transition={jellySpring}>
              {tab === tb.id && <motion.span layoutId="tabBlob" className="tab-blob" transition={{ type: 'spring', stiffness: 420, damping: 22 }} />}
              <svg viewBox="0 0 24 24" className="tab-ico" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{I[tb.id]}</svg>
              <span className="tab-txt">{tb.label}</span>
            </motion.button>
          ))}
          <div className="tab-foot">CAT · IBPS PO · RRB PO</div>
        </nav>
        <main className="main">
          <AnimatePresence mode="wait">
            <motion.div key={tab}
              initial={{ opacity: 0, y: 18, scaleY: 0.96, scaleX: 1.02 }}
              animate={{ opacity: 1, y: 0, scaleY: 1, scaleX: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
              {screen}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  )
}
