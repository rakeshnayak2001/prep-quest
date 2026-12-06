import { motion, AnimatePresence, useSpring, useTransform, animate } from 'framer-motion'
import { useEffect, useState } from 'react'

// Jelly spring presets — squash & stretch on press, wobbly settle.
export const jellySpring = { type: 'spring', stiffness: 520, damping: 11, mass: 0.7 }
export const softSpring = { type: 'spring', stiffness: 260, damping: 22 }
export const jellyTap = { scaleX: 1.12, scaleY: 0.86 }
export const jellyHover = { scaleX: 0.97, scaleY: 1.04 }

export function Jelly({ as = 'button', className = '', children, onClick, style, disabled, title, ...rest }) {
  const C = motion[as]
  return (
    <C
      className={'jelly ' + className}
      whileTap={disabled ? undefined : jellyTap}
      whileHover={disabled ? undefined : jellyHover}
      transition={jellySpring}
      onClick={onClick}
      style={style}
      disabled={disabled}
      title={title}
      {...rest}
    >
      {children}
    </C>
  )
}

// Card that wobbles in when mounted (staggered by index)
export function JellyCard({ i = 0, className = '', children, style, onClick, layout }) {
  return (
    <motion.div
      layout={layout}
      className={'card ' + className}
      style={style}
      onClick={onClick}
      initial={{ opacity: 0, y: 26, scaleX: 0.92, scaleY: 1.08 }}
      animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ ...jellySpring, stiffness: 380, damping: 14, delay: i * 0.05 }}
      whileTap={onClick ? { scaleX: 1.03, scaleY: 0.96 } : undefined}
    >
      {children}
    </motion.div>
  )
}

// Number that springs to its new value with a squish
export function BounceNum({ value, decimals = 1, suffix = '' }) {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    const c = animate(shown, value, { duration: 0.6, ease: [0.34, 1.56, 0.64, 1], onUpdate: setShown })
    return c.stop
    // eslint-disable-next-line
  }, [value])
  return (
    <motion.span key={value} initial={{ scaleY: 0.7, scaleX: 1.2 }} animate={{ scaleY: 1, scaleX: 1 }} transition={jellySpring} style={{ display: 'inline-block' }}>
      {Number(shown).toFixed(decimals)}{suffix}
    </motion.span>
  )
}

// Gooey progress ring
export function Ring({ value, max, size = 190, stroke = 14, color = '#d9c06a', children }) {
  const r = (size - stroke) / 2
  const C = 2 * Math.PI * r
  const pct = Math.min(1, max ? value / max : 0)
  const spring = useSpring(0, { stiffness: 90, damping: 14 })
  useEffect(() => { spring.set(pct) }, [pct])
  const dash = useTransform(spring, (p) => `${p * C} ${C}`)
  return (
    <motion.div className="ring" style={{ width: size, height: size }}
      animate={{ scale: [1, 1.04, 0.98, 1] }} transition={{ duration: 0.7 }} key={Math.round(pct * 100)}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="butt" opacity={pct > 0 ? 1 : 0} style={{ strokeDasharray: dash, rotate: -90, transformOrigin: '50% 50%' }} />
      </svg>
      <div className="ring-inner">{children}</div>
    </motion.div>
  )
}

// Floating morphing blobs behind everything
export function Blobs() {
  const blobs = [
    { c: '#7a5cff', x: '-10%', y: '-8%', s: 420, d: 18 },
    { c: '#14b884', x: '65%', y: '10%', s: 360, d: 22 },
    { c: '#ff7a45', x: '30%', y: '70%', s: 380, d: 26 },
  ]
  return (
    <div className="blobs" aria-hidden>
      {blobs.map((b, i) => (
        <motion.div key={i} className="blob"
          style={{ background: b.c, width: b.s, height: b.s, left: b.x, top: b.y }}
          animate={{
            borderRadius: ['42% 58% 70% 30% / 45% 45% 55% 55%', '70% 30% 46% 54% / 30% 39% 61% 70%', '42% 58% 70% 30% / 45% 45% 55% 55%'],
            x: [0, 40, -20, 0], y: [0, -30, 25, 0], scale: [1, 1.12, 0.94, 1],
          }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  )
}

// Jelly confetti burst
export function Burst({ show }) {
  const parts = Array.from({ length: 22 })
  const colors = ['#7f8fd0', '#a99fcb', '#d08f86', '#83b9bf', '#d9c06a']
  return (
    <AnimatePresence>
      {show && (
        <div className="burst">
          {parts.map((_, i) => {
            const a = (i / parts.length) * Math.PI * 2
            const d = 90 + (i % 5) * 24
            return (
              <motion.span key={i} className="dot" style={{ background: colors[i % 5] }}
                initial={{ x: 0, y: 0, scale: 0 }}
                animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, scale: [0, 1.4, 0.6, 0], rotate: 180 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut' }} />
            )
          })}
        </div>
      )}
    </AnimatePresence>
  )
}

// Bottom sheet modal
export function Sheet({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="sheet" onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%', scaleX: 0.9 }} animate={{ y: 0, scaleX: 1 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => { if (i.offset.y > 120) onClose() }}>
            <div className="sheet-grip" />
            {title && <h3 className="sheet-title">{title}</h3>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Stepper({ value, onChange, step = 0.25, color }) {
  return (
    <div className="stepper">
      <Jelly className="step-btn" onClick={() => onChange(Math.max(0, +(value - step).toFixed(2)))} aria-label="decrease">−</Jelly>
      <span className="step-val" style={{ color }}><BounceNum value={value} decimals={2} /></span>
      <Jelly className="step-btn plus" style={{ background: color }} onClick={() => onChange(+(value + step).toFixed(2))} aria-label="increase">+</Jelly>
    </div>
  )
}

export function LinkChips({ topic, compact }) {
  if (!topic) return null
  const links = [topic.video && { ...topic.video, kind: 'watch' }, topic.practice && { ...topic.practice, kind: 'practice' }].filter(Boolean)
  return (
    <div className={'link-chips' + (compact ? ' compact' : '')} onClick={(e) => e.stopPropagation()}>
      {links.map((l) => (
        <motion.a key={l.kind} href={l.url} target="_blank" rel="noopener noreferrer" className={'link-chip ' + l.kind}
          whileTap={jellyTap} whileHover={jellyHover} transition={jellySpring}>
          <span className="lc-ico">{l.kind === 'watch' ? '▶' : '✎'}</span>
          <span className="lc-txt">{compact ? (l.kind === 'watch' ? 'Watch' : 'Practice') : l.label}</span>
        </motion.a>
      ))}
    </div>
  )
}
