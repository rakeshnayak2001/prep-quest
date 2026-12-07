// Zero-cost stand-in for framer-motion: renders plain elements instantly.
// Static end-states from `animate` (width/height/rotate/background) are applied as inline styles,
// everything else (springs, enter/exit, loops) is dropped for speed.
import { createElement, forwardRef } from 'react'

const STRIP = new Set(['initial', 'animate', 'exit', 'transition', 'whileTap', 'whileHover', 'whileInView', 'whileFocus',
  'layout', 'layoutId', 'drag', 'dragConstraints', 'dragElastic', 'onDragEnd', 'variants', 'custom'])

function staticStyle(animate) {
  if (!animate || typeof animate !== 'object' || Array.isArray(animate)) return null
  const s = {}
  for (const k of ['width', 'height', 'background']) if (animate[k] != null && !Array.isArray(animate[k])) s[k] = animate[k]
  if (typeof animate.rotate === 'number') s.transform = `rotate(${animate.rotate}deg)`
  return s
}

const cache = {}
export const motion = new Proxy({}, {
  get(_, tag) {
    if (!cache[tag]) {
      const C = forwardRef((props, ref) => {
        const p = { ref }
        for (const k in props) if (!STRIP.has(k)) p[k] = props[k]
        const st = staticStyle(props.animate)
        if (st) p.style = { ...(props.style || {}), ...st }
        return createElement(tag, p)
      })
      C.displayName = 'm.' + String(tag)
      cache[tag] = C
    }
    return cache[tag]
  },
})
export const AnimatePresence = ({ children }) => children
export const MotionConfig = ({ children }) => children
