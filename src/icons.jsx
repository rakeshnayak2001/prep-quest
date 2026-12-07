// Simple line icons (24×24, stroke-based)
const P = {
  quant: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h.01M12 18h.01" /></>,
  reasoning: <path d="M10 4h4v2a2 2 0 104 0V4h2v6h-2a2 2 0 100 4h2v6h-6v-2a2 2 0 10-4 0v2H4v-6h2a2 2 0 100-4H4V4h6z" />,
  english: <><path d="M3 5.5A1.5 1.5 0 014.5 4H10a2 2 0 012 2v14a2 2 0 00-2-2H3V5.5z" /><path d="M21 5.5A1.5 1.5 0 0019.5 4H14a2 2 0 00-2 2v14a2 2 0 012-2h7V5.5z" /></>,
  awareness: <><path d="M4 5h13v14H6a2 2 0 01-2-2V5z" /><path d="M17 9h3v8a2 2 0 01-2 2M8 9h5M8 13h5M8 16h3" /></>,
  mock: <><circle cx="12" cy="13" r="7" /><path d="M12 9.5V13l2.5 1.5M10 3h4M12 3v3" /></>,
  extra: <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  today: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  calendar: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
  syllabus: <><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4z" /><path d="M5 17a3 3 0 013-3h11M9 8h6" /></>,
  mocks: <path d="M4 19l5-6 4 3 7-9M15 7h5v5" />,
  stats: <path d="M5 20V10M12 20V4M19 20v-7" />,
  flame: <path d="M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-8.5z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".5" /></>,
  kit: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18M11 13v2h2v-2" /></>,
  sync: <path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5" />,
}

export function Icon({ name, size = 18, stroke = 2.2, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden>
      {P[name] || P.extra}
    </svg>
  )
}

// Pastel square tile with a dark icon
export function Tile({ name, color, size = 34, icon = 18, style }) {
  return (
    <span className="tile-ico" style={{ background: color, width: size, height: size, ...style }}>
      <Icon name={name} size={icon} />
    </span>
  )
}
