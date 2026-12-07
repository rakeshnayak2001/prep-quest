import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { useStore, todayISO, FIRST_DAY, LAST_DAY } from './store'
import { jellySpring } from './ui'
import { Icon } from './icons'
import Today from './screens/Today'
import Calendar from './screens/Calendar'
import Syllabus from './screens/Syllabus'
import Mocks from './screens/Mocks'
import Stats from './screens/Stats'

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
      <div className="shell">
        <nav className="tabbar">
          <div className="brand"><motion.span className="brand-mark" whileHover={{ rotate: -8, scaleX: 1.1, scaleY: 0.9 }} transition={jellySpring}><Icon name="check" size={16} stroke={3} /></motion.span>PREP QUEST</div>
          {TABS.map((tb) => (
            <motion.button key={tb.id} className={'tab ' + (tab === tb.id ? 'active' : '')} onClick={() => setTab(tb.id)}
              whileTap={{ scaleX: 1.2, scaleY: 0.82 }} transition={jellySpring}>
              {tab === tb.id && <motion.span layoutId="tabBlob" className="tab-blob" transition={{ type: 'spring', stiffness: 420, damping: 22 }} />}
              <span className="tab-ico"><Icon name={tb.id} size={20} /></span>
              <span className="tab-txt">{tb.label}</span>
            </motion.button>
          ))}
          <div className="tab-foot">CAT 2027 · 28 Nov (expected)</div>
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
