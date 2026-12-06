import { useEffect, useRef, useState, useCallback } from 'react'
import planData from './data/plan.json'

export const SUBJECTS = [
  { key: 'quant', label: 'Quant', short: 'QA', color: '#7f8fd0', deep: '#7f8fd0' },
  { key: 'reasoning', label: 'Reasoning / LR', short: 'LR', color: '#a99fcb', deep: '#a99fcb' },
  { key: 'english', label: 'English / RC', short: 'RC', color: '#d08f86', deep: '#d08f86' },
  { key: 'awareness', label: 'Awareness', short: 'GA', color: '#83b9bf', deep: '#83b9bf' },
  { key: 'mock', label: 'Mock / analysis', short: 'MK', color: '#a9c27f', deep: '#a9c27f' },
]
export const EXAMS = ['CAT', 'IBPS PO Pre', 'IBPS PO Mains', 'RRB PO Pre', 'RRB PO Mains', 'Sectional']
export const STATUSES = ['Not started', 'In progress', 'Done', 'Revised']

const LS_STATE = 'pq_state_v1'
const LS_KEY = 'pq_sync_key'

// ---------- dates ----------
export const iso = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const todayISO = () => iso(new Date())
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d) }
export const isWeekend = (s) => { const w = parseISO(s).getDay(); return w === 0 || w === 6 }
export const fmt = (s, opts) => parseISO(s).toLocaleDateString('en-IN', opts || { weekday: 'short', day: 'numeric', month: 'short' })

export const PLAN = planData
export const FIRST_DAY = Object.keys(planData.days).sort()[0]
export const LAST_DAY = Object.keys(planData.days).sort().slice(-1)[0]

export function phaseFor(date) {
  let cur = null
  for (const p of planData.phases) if (date >= p.start) cur = p
  return cur
}

// ---------- state ----------
const seed = () => ({
  v: 1,
  days: { '2026-12-05': { h: { quant: 0, reasoning: 0, english: 0, awareness: 0, mock: 0 }, rc: false, notes: 'No study (logged on 6 Dec)', covered: '', done: {}, u: 1 } },
  topics: {},
  mocks: {},
  targets: {},
})

export function mergeState(a, b) {
  if (!a) return b
  if (!b) return a
  const out = { v: 1 }
  for (const k of ['days', 'topics', 'mocks', 'targets']) {
    const A = a[k] || {}, B = b[k] || {}
    const m = { ...A }
    for (const id of Object.keys(B)) {
      if (!m[id] || (B[id].u || 0) > (m[id].u || 0)) m[id] = B[id]
    }
    out[k] = m
  }
  return out
}

function newKey() {
  const a = new Uint8Array(12)
  crypto.getRandomValues(a)
  return Array.from(a, (x) => x.toString(36).padStart(2, '0')).join('').slice(0, 20)
}

export function prettyKey(k) { return (k || '').replace(/(.{5})/g, '$1-').replace(/-$/, '') }

export function useStore() {
  const [state, setState] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(LS_STATE)); if (s && s.v) return mergeState(seed(), s) } catch {}
    return seed()
  })
  const [syncKey, setSyncKeyRaw] = useState(() => {
    let k = localStorage.getItem(LS_KEY)
    if (!k) { k = newKey(); localStorage.setItem(LS_KEY, k) }
    return k
  })
  const [sync, setSync] = useState({ status: 'idle', at: null })
  const pushTimer = useRef(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => { localStorage.setItem(LS_STATE, JSON.stringify(state)) }, [state])

  const pull = useCallback(async (key = syncKey) => {
    try {
      setSync((s) => ({ ...s, status: 'syncing' }))
      const r = await fetch(`/api/sync?key=${encodeURIComponent(key)}`)
      if (r.status === 501) return setSync({ status: 'off', at: null })
      if (!r.ok) throw new Error('pull ' + r.status)
      const j = await r.json()
      if (j.state) setState((cur) => mergeState(cur, j.state))
      setSync({ status: 'ok', at: Date.now() })
    } catch { setSync((s) => ({ ...s, status: 'offline' })) }
  }, [syncKey])

  const push = useCallback(async () => {
    try {
      setSync((s) => ({ ...s, status: 'syncing' }))
      const r = await fetch('/api/sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: syncKey, state: stateRef.current }),
      })
      if (r.status === 501) return setSync({ status: 'off', at: null })
      if (!r.ok) throw new Error('push ' + r.status)
      const j = await r.json()
      if (j.state) setState((cur) => mergeState(cur, j.state))
      setSync({ status: 'ok', at: Date.now() })
    } catch { setSync((s) => ({ ...s, status: 'offline' })) }
  }, [syncKey])

  useEffect(() => { pull() }, [pull])
  useEffect(() => {
    const onFocus = () => pull()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [pull])

  const schedulePush = () => {
    clearTimeout(pushTimer.current)
    pushTimer.current = setTimeout(push, 1200)
  }

  const mutate = (fn) => {
    setState((cur) => { const next = fn(structuredClone(cur)); return next })
    schedulePush()
  }

  const api = {
    state, sync, syncKey,
    setSyncKey: (k) => { const c = k.replace(/[^a-z0-9]/gi, '').toLowerCase(); localStorage.setItem(LS_KEY, c); setSyncKeyRaw(c); setTimeout(() => pull(c), 50) },
    syncNow: async () => { await pull(); await push() },
    day: (date) => state.days[date] || { h: { quant: 0, reasoning: 0, english: 0, awareness: 0, mock: 0 }, rc: false, notes: '', covered: '', done: {} },
    target: (date) => state.targets[date]?.t ?? planData.days[date]?.target ?? (isWeekend(date) ? 6 : 4),
    setDay: (date, patch) => mutate((s) => {
      const d = s.days[date] || { h: { quant: 0, reasoning: 0, english: 0, awareness: 0, mock: 0 }, rc: false, notes: '', covered: '', done: {} }
      s.days[date] = { ...d, ...patch, h: { ...d.h, ...(patch.h || {}) }, u: Date.now() }
      return s
    }),
    setTarget: (date, t) => mutate((s) => { s.targets[date] = { t, u: Date.now() }; return s }),
    topic: (id) => state.topics[id] || { status: 'Not started', conf: 0, qs: 0, acc: '' },
    setTopic: (id, patch) => mutate((s) => { s.topics[id] = { ...(s.topics[id] || { status: 'Not started', conf: 0, qs: 0, acc: '' }), ...patch, u: Date.now() }; return s }),
    saveMock: (m) => mutate((s) => { const id = m.id || 'm' + Date.now().toString(36); s.mocks[id] = { ...m, id, u: Date.now() }; return s }),
    deleteMock: (id) => mutate((s) => { s.mocks[id] = { ...s.mocks[id], del: true, u: Date.now() }; return s }),
    importState: (obj) => mutate((s) => mergeState(s, obj)),
  }
  return api
}

// ---------- derived ----------
export const totalH = (day) => SUBJECTS.reduce((a, s) => a + (Number(day?.h?.[s.key]) || 0), 0)

export function dayStatus(store, date, today = todayISO()) {
  const t = totalH(store.day(date)), tgt = store.target(date)
  if (t === 0) return date < today ? 'missed' : date === today ? 'today' : 'future'
  return t >= tgt ? 'met' : 'short'
}

export function streak(store, today = todayISO()) {
  let n = 0, d = today
  if (totalH(store.day(d)) === 0) d = addDays(d, -1)
  while (d >= FIRST_DAY && totalH(store.day(d)) > 0) { n++; d = addDays(d, -1) }
  return n
}

export function planNote(text = '') {
  const m = text.match(/^(Short day \([^)]*\)):\s*/)
  return m ? m[1] : null
}

export function parsePlan(text = '') {
  text = text.replace(/^Short day \([^)]*\):\s*/, '')
  return text.split(' | ').map((seg, i) => {
    const t = seg.trim()
    const l = t.toLowerCase()
    let subject = 'extra'
    if (t.startsWith('★') || l.includes('mock') || l.includes('sectional') || l.startsWith('cat:')) subject = 'mock'
    else if (l.startsWith('quant') || l.startsWith('cat quant') || l.includes(' qa ') || l.startsWith('weak qa')) subject = 'quant'
    else if (l.startsWith('reasoning') || l.startsWith('cat lr') || l.startsWith('bank mains') || l.startsWith('rrb po')) subject = 'reasoning'
    else if (l.startsWith('english') || l.startsWith('varc') || l.includes('rc')) subject = 'english'
    else if (l.includes('awareness') || l.includes('newspaper')) subject = 'awareness'
    const m = t.match(/^([^:]{2,30}):\s*(.*)$/)
    const label = m ? m[1].replace('★', '').trim() : (subject === 'mock' ? 'Mock' : 'Task')
    let body = m ? m[2] : t.replace('★', '').trim()
    const prog = body.match(/\((\d+)\/(\d+)\)/)
    return { i, subject, label, body: body.replace(/\s*\(\d+\/\d+\)/, ''), prog: prog ? [Number(prog[1]), Number(prog[2])] : null, star: t.startsWith('★') }
  })
}

// Find the syllabus topics a plan line refers to
const TOPICS_BY_LEN = [...planData.topics].sort((a, b) => b.topic.length - a.topic.length)
const ALIASES = [
  [/linear seating/i, 'Linear seating arrangement'],
  [/circular seating/i, 'Circular seating arrangement'],
  [/\bRCs?\b|reading/i, 'Reading Comprehension (daily)'],
  [/10 new words|vocab/i, 'Vocabulary from reading'],
  [/puzzle/i, 'Floor / box puzzles'],
  [/awareness|newspaper/i, 'Current affairs (last 6 months)'],
  [/descriptive/i, 'Descriptive: essay & letter (IBPS PO mains)'],
  [/WAT/i, 'WAT / essay practice'],
]
export function topicsFor(text = '') {
  const found = []
  let rest = text
  for (const t of TOPICS_BY_LEN) if (rest.includes(t.topic)) { found.push(t); rest = rest.replace(t.topic, '') }
  for (const [re, name] of ALIASES) {
    if (re.test(rest)) { const t = planData.topics.find((x) => x.topic === name); if (t && !found.includes(t)) found.push(t) }
  }
  return found.slice(0, 2)
}
export const topicFor = (text) => topicsFor(text)[0] || null
