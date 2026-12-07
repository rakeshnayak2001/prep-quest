import { useState } from 'react'
import { Jelly, JellyCard, Sheet, ThemeToggle } from '../ui'
import { MISTAKES, todayISO, fmt } from '../store'

// What a paid course gives you, and the free replacement this app points to.
const COMPARE = [
  ['Concept classes', 'Live + recorded classes', 'Rodha, Ravi Prakash, Elites Grid on YouTube; percentyl.in', 'ok'],
  ['Topic practice', '100+ topic tests, question banks', 'Warm-up links, then CAT PYQs by topic (free on Cracku / iQuanta)', 'ok'],
  ['Study plan', 'Fixed batch timetable', 'Day-by-day plan here, built around your job (≈24 h a week, light Wednesdays)', 'ok'],
  ['Revision', '"3–4 revisions" promise', 'Automatic spaced revision at day 3, 10 and 30 for every topic you finish', 'ok'],
  ['Mock analysis', 'AI analysis, error tracker', 'Marks lost by reason (Mocks tab) + error log with redo (below)', 'ok'],
  ['Doubt solving', 'Mentors, WhatsApp groups', 'Ask Claude with a photo of the question; percentyl forum; r/CATpreparation', 'ok'],
  ['Full mocks with all-India percentile', '30–45 mocks', '~12 free mocks (below), then one cheap mock series by July', 'meh'],
  ['GDPI', 'WAT / PI classes', 'P4 plan here; pay for mock interviews only once you have calls (Jan 2028)', 'meh'],
]

const FREE_MOCKS = [
  ['Official CAT mock', 'iimcat.ac.in · real interface, released before CAT', 'https://iimcat.ac.in', 'Free'],
  ['Cracku free mocks', '3 full mocks with video solutions', 'https://cracku.in/cat-mock-test', 'Free'],
  ['Career Launcher free mocks', 'About 5 full-length free mocks', 'https://www.careerlauncher.com/cat-mba/', 'Free'],
  ['2IIM free mocks', '3 tests with sign-up, incl. past CAT papers', 'https://www.2iim.com/', 'Free'],
]
const PYQS = [
  ['Cracku CAT previous papers', 'All slots up to CAT 2026, with solutions', 'https://cracku.in/cat-previous-papers', 'Free'],
  ['iQuanta previous papers', 'Papers up to CAT 2025', 'https://www.iquanta.in/test/cat-previous-papers', 'Free'],
]
const LEARN = [
  ['Rodha (Ravi Prakash) · Quant', 'Full arithmetic + algebra playlists for CAT 2027', 'https://www.youtube.com/results?search_query=Rodha+CAT+2027+quant+Ravi+Prakash', 'Free'],
  ['Elites Grid · DILR', 'Set-type walkthroughs', 'https://www.youtube.com/results?search_query=Elites+Grid+DILR+CAT', 'Free'],
  ['percentyl.in', 'Videos, question banks, formula sheets, doubt forum', 'https://percentyl.in/', 'Free'],
  ['Aeon essays · daily reading', 'Closest free match to CAT RC passages', 'https://aeon.co/essays', 'Free'],
  ['The Guardian Long Read', 'Second source for long-form reading', 'https://www.theguardian.com/news/series/the-long-read', 'Free'],
]
const BUY = [
  ['T.I.M.E. AIMCAT', 'Toughest mocks; Elite plan ≈30 mocks', 'https://www.time4education.com/', '≈ ₹1,750'],
  ['Cracku mock series', '≈25 all-India mocks, faculty live attempt', 'https://cracku.in/cat/upgrade', '≈ ₹2,999'],
  ['IMS SimCAT Core 15', 'Closest to actual CAT pattern', 'https://www.imsindia.com/cat-test-series/', '≈ ₹2,950 + GST'],
]

function ResList({ items }) {
  return (
    <div className="res-list">
      {items.map(([t, d, url, price]) => (
        <a key={t} className="res press" href={url} target="_blank" rel="noopener noreferrer">
          <div><b>{t}</b><span>{d}</span></div><em>{price}</em>
        </a>
      ))}
    </div>
  )
}

const blank = () => ({ date: todayISO(), section: 'QA', topic: '', why: 'concept', note: '', redone: false })

export default function Kit({ store, theme, toggleTheme }) {
  const [form, setForm] = useState(null)
  const errs = Object.values(store.state.errors || {}).filter((e) => !e.del).sort((a, b) => (a.redone === b.redone ? (a.date < b.date ? 1 : -1) : a.redone ? 1 : -1))
  const open = errs.filter((e) => !e.redone).length
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="screen">
      <div className="page-head"><h1 className="page-title">Kit</h1><ThemeToggle theme={theme} toggle={toggleTheme} /></div>
      <div className="kit-grid">
        <JellyCard className="block wide">
          <h3>Free kit vs paid courses</h3>
          <p className="muted small">CATKing (₹15k–30k), iQuanta (≈₹31k–55k), IMS / T.I.M.E. / Career Launcher (≈₹33k–47k online) mostly sell five things: classes, question banks, a schedule, mocks and analysis. Here's what replaces each one for free.</p>
          <table className="kit-table">
            <thead><tr><th>What</th><th>Paid course</th><th>Your free replacement</th><th></th></tr></thead>
            <tbody>
              {COMPARE.map(([w, p, f, ok]) => <tr key={w}><td>{w}</td><td className="muted">{p}</td><td>{f}</td><td className={ok}>{ok === 'ok' ? '✓' : '≈'}</td></tr>)}
            </tbody>
          </table>
          <p className="small"><b>Total: about ₹2,000–3,000 (one mock series) instead of ₹20,000–55,000.</b> Mocks are the one thing you can't fully copy for free, because you need thousands of other test-takers to get a real percentile.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Free full mocks</h3>
          <ResList items={FREE_MOCKS} />
          <p className="muted small">Use these for the monthly Sunday mocks until July. Save the official IIM mock for October.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Buy one mock series (by July 2027)</h3>
          <ResList items={BUY} />
          <p className="muted small">Pick one, not all three. Prices from Dec 2026 listings for the CAT 2026 series; 2027 series usually launch mid-year. Wait for that launch instead of buying now.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Past CAT papers (PYQs)</h3>
          <ResList items={PYQS} />
          <p className="muted small">PYQs are the best practice material there is. Paid question banks are written to imitate them.</p>
        </JellyCard>

        <JellyCard className="block">
          <h3>Learn + read</h3>
          <ResList items={LEARN} />
        </JellyCard>

        <JellyCard className="block">
          <h3>Mock analysis routine (2 h)</h3>
          <ol className="steps">
            <li>Log the score, section scores and percentile in Mocks.</li>
            <li>Retry every wrong and skipped question <b>untimed</b>.</li>
            <li>Tag each one: {MISTAKES.map((m) => m.label).join(' · ')}.</li>
            <li>Enter the marks lost per reason, then add the ones worth redoing to the error log below.</li>
            <li>Read the solution for every question you got right <b>slowly</b>: there's often a 30-second method.</li>
            <li>Write one action for the week, e.g. “2 extra TSD sets” or “skip any LR set over 12 min”.</li>
          </ol>
        </JellyCard>

        <JellyCard className="block wide">
          <div className="title-row" style={{ margin: 0 }}>
            <h3 style={{ margin: 0 }}>Error log <span className="muted small">{open} to redo</span></h3>
            <Jelly className="add-btn" onClick={() => setForm(blank())}>＋ Add mistake</Jelly>
          </div>
          <p className="muted small">Every question you got wrong for a fixable reason goes here. Redo them on Wednesdays and after mocks. Mark “Redone” only once you solve it cold, without looking.</p>
          {errs.length === 0 && <p className="muted small">No mistakes logged yet.</p>}
          {errs.map((e) => (
            <div key={e.id} className={'err-row' + (e.redone ? ' redone' : '')}>
              <div onClick={() => setForm(e)} style={{ cursor: 'pointer' }}>
                <b>{e.section} · {e.topic || 'Untitled'}</b>
                <div className="muted small">{fmt(e.date)} · {MISTAKES.find((m) => m.k === e.why)?.label}{e.note ? ' · ' + e.note : ''}</div>
              </div>
              <Jelly className={'pill ' + (e.redone ? 'active' : '')} onClick={() => store.saveError({ ...e, redone: !e.redone })}>{e.redone ? 'Redone ✓' : 'Redo'}</Jelly>
            </div>
          ))}
        </JellyCard>
      </div>

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit mistake' : 'Add mistake'}>
        {form && (
          <div className="form">
            <label>Section</label>
            <div className="quick-row">{['QA', 'DILR', 'VARC'].map((x) => <Jelly key={x} className={'pill ' + (form.section === x ? 'active' : '')} onClick={() => setForm({ ...form, section: x })}>{x}</Jelly>)}</div>
            <div className="two">
              <div><label>Date</label><input type="date" className="input" value={form.date} onChange={set('date')} /></div>
              <div><label>Topic / source</label><input className="input" placeholder="e.g. TSD · SimCAT 3 Q14" value={form.topic} onChange={set('topic')} /></div>
            </div>
            <label>Why it went wrong</label>
            <div className="quick-row wrap">{MISTAKES.map((m) => <Jelly key={m.k} className={'pill ' + (form.why === m.k ? 'active' : '')} onClick={() => setForm({ ...form, why: m.k })}>{m.label}</Jelly>)}</div>
            <p className="muted small">Fix: {MISTAKES.find((m) => m.k === form.why)?.fix}</p>
            <label>What to remember</label>
            <textarea className="notes" rows={2} value={form.note} onChange={set('note')} />
            <div className="quick-row">
              <Jelly className="primary" onClick={() => { store.saveError(form); setForm(null) }}>Save</Jelly>
              {form.id && <Jelly className="danger" onClick={() => { store.deleteError(form.id); setForm(null) }}>Delete</Jelly>}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
