import { motion, AnimatePresence, MotionConfig } from './motion'
import { useState } from 'react'
import { useStore, todayISO, FIRST_DAY, LAST_DAY } from './store'
import { jellySpring, useTheme, ThemeToggle } from './ui'
import { Icon } from './icons'
import Today from './screens/Today'
import Calendar from './screens/Calendar'
import Syllabus from './screens/Syllabus'
import Mocks from './screens/Mocks'
import Stats from './screens/Stats'
import Kit from './screens/Kit'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'mocks', label: 'Mocks' },
  { id: 'kit', label: 'Kit' },
  { id: 'stats', label: 'Stats' },
]

export default function App() {
  const store = useStore()
  const [theme, toggleTheme] = useTheme()
  const [tab, setTab] = useState('today')
  const t = todayISO()
  const [date, setDate] = useState(t < FIRST_DAY ? FIRST_DAY : t > LAST_DAY ? LAST_DAY : t)
  const openDay = (d) => { setDate(d); setTab('today'); window.scrollTo(0, 0) }

  const screen = {
    today: <Today store={store} date={date} setDate={setDate} theme={theme} toggleTheme={toggleTheme} />,
    calendar: <Calendar store={store} openDay={openDay} theme={theme} toggleTheme={toggleTheme} />,
    syllabus: <Syllabus store={store} theme={theme} toggleTheme={toggleTheme} />,
    mocks: <Mocks store={store} theme={theme} toggleTheme={toggleTheme} />,
    kit: <Kit store={store} theme={theme} toggleTheme={toggleTheme} />,
    stats: <Stats store={store} theme={theme} toggleTheme={toggleTheme} />,
  }[tab]

  return (
    <MotionConfig reducedMotion="user">
      <div className="shell">
        <nav className="tabbar">
          <div className="brand"><motion.span className="brand-mark" whileHover={{ rotate: -8, scaleX: 1.1, scaleY: 0.9 }} transition={jellySpring}><Icon name="check" size={16} stroke={3} /></motion.span>PREP QUEST</div>
          {TABS.map((tb) => (
            <button key={tb.id} className={'tab ' + (tab === tb.id ? 'active' : '')} onPointerDown={() => setTab(tb.id)} onClick={() => setTab(tb.id)}>
              {tab === tb.id && <span className="tab-blob" />}
              <span className="tab-ico"><Icon name={tb.id} size={20} /></span>
              <span className="tab-txt">{tb.label}</span>
            </button>
          ))}
          <div className="side-theme"><ThemeToggle theme={theme} toggle={toggleTheme} label /></div>
          <div className="tab-foot">CAT 2027 · 28 Nov (expected)</div>
        </nav>
        <main className="main">
          <div key={tab}>{screen}</div>
        </main>
      </div>
    </MotionConfig>
  )
}
