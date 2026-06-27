// Small inline SVG icons so we avoid an icon dependency. Each takes className.

export function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" strokeLinecap="round" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
      <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
    </svg>
  )
}

export function StarIcon({ className = 'h-3.5 w-3.5', filled = true }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2l2.9 6.26 6.6.62-4.95 4.5 1.4 6.62L12 17.27 6.05 20.5l1.4-6.62L2.5 8.88l6.6-.62L12 2z" />
    </svg>
  )
}

export function HeartIcon({ className = 'h-5 w-5', filled = false }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'rgba(0,0,0,0.5)'} stroke="white" strokeWidth="2">
      <path d="M12 21s-7.5-4.9-10-9.5C.5 8 2 4.5 5.5 4.5c2 0 3.4 1.2 4.5 2.6 1.1-1.4 2.5-2.6 4.5-2.6C18.5 4.5 20 8 22 11.5 19.5 16.1 12 21 12 21z" />
    </svg>
  )
}

export function GlobeIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
    </svg>
  )
}

export function MenuIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
      <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
      <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
    </svg>
  )
}

// The three product-nav illustrations are represented with simple emoji-glyph tiles.
export function ProductGlyph({ glyph, className = 'text-2xl' }) {
  return <span className={className} aria-hidden>{glyph}</span>
}

// Laurel wreath that flanks the listing-detail rating number (design.md rating-display-card).
// `side` mirrors the branch so a matching pair can sit left and right of the score.
export function Laurel({ className = 'h-16 w-6', side = 'left' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 64"
      fill="currentColor"
      aria-hidden
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* main stem */}
      <path d="M19 2c-7 9-10 19-10 30s3 21 10 30" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* leaves along the stem */}
      <g>
        <ellipse cx="13" cy="13" rx="4.5" ry="2.2" transform="rotate(-35 13 13)" />
        <ellipse cx="10.5" cy="22" rx="4.8" ry="2.3" transform="rotate(-22 10.5 22)" />
        <ellipse cx="9.5" cy="32" rx="5" ry="2.4" transform="rotate(-6 9.5 32)" />
        <ellipse cx="10.5" cy="42" rx="4.8" ry="2.3" transform="rotate(12 10.5 42)" />
        <ellipse cx="13" cy="51" rx="4.5" ry="2.2" transform="rotate(28 13 51)" />
      </g>
    </svg>
  )
}
