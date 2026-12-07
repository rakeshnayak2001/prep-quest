import { useEffect, useState } from 'react'

// Kept for call sites that still pass these; they are no-ops now (instant UI).
export const jellySpring = {}
export const softSpring = {}
export const jellyTap = {}
export const jellyHover = {}

// Instant press feedback is pure CSS (.press:active), no JS animation.
export function Jelly({ as = 'button', className = '', children, ...rest }) {
  const C = as
  return <C className={'press ' + className} {...rest}>{children}</C>
}

export function JellyCard({ className = '', children, style, onClick }) {
  return (
    <div className={'card ' + (onClick ? 'press-soft ' : '') + className} style={style} onClick={onClick}>
      {children}
    </div>
  )
}

export function BounceNum({ value, decimals = 1, suffix = '' }) {
  return <span>{Number(value).toFixed(decimals)}{suffix}</span>
}

export function Ring({ value, max, size = 150, stroke = 12, color = 'var(--accent)', children }) {
  const r = (size - stroke) / 2
  const C = 2 * Math.PI * r
  const pct = Math.min(1, max ? value / max : 0)
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--track)" strokeWidth={stroke} fill="none" />
        {pct > 0 && <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${pct * C} ${C}`} />}
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  )
}

export function Burst() { return null }

export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" onClick={onClose} />
        {title && <h3 className="sheet-title">{title}</h3>}
        {children}
      </div>
    </div>
  )
}

export function Stepper({ value, onChange, step = 0.25, color }) {
  return (
    <div className="stepper">
      <button className="step-btn press" onClick={() => onChange(Math.max(0, +(value - step).toFixed(2)))} aria-label="decrease">−</button>
      <span className="step-val">{Number(value).toFixed(2)}</span>
      <button className="step-btn plus press" style={{ background: color }} onClick={() => onChange(+(value + step).toFixed(2))} aria-label="increase">+</button>
    </div>
  )
}

export function LinkChips({ topic, compact }) {
  if (!topic) return null
  const links = [topic.video && { ...topic.video, kind: 'watch' }, topic.practice && { ...topic.practice, kind: 'practice' }, topic.pyq && { ...topic.pyq, kind: 'pyq' }].filter(Boolean)
  return (
    <div className={'link-chips' + (compact ? ' compact' : '')} onClick={(e) => e.stopPropagation()}>
      {links.map((l) => (
        <a key={l.kind} href={l.url} target="_blank" rel="noopener noreferrer" className={'link-chip press ' + l.kind}>
          <span className="lc-ico">{{ watch: '▶', practice: '✎', pyq: '◎' }[l.kind]}</span>
          <span className="lc-txt">{compact ? { watch: 'Watch', practice: 'Warm-up', pyq: 'CAT PYQs' }[l.kind] : l.label}</span>
        </a>
      ))}
    </div>
  )
}

// Theme: light by default, dark on toggle; remembered per device
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('pq_theme', theme) } catch {}
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', theme === 'dark' ? '#161513' : '#f6f4ef')
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}

export function ThemeToggle({ theme, toggle, label }) {
  return (
    <button className={'theme-btn press' + (label ? ' with-label' : '')} onClick={toggle} aria-label="Toggle dark mode" title="Toggle dark mode">
      {theme === 'dark'
        ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" /></svg>}
      {label && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  )
}
