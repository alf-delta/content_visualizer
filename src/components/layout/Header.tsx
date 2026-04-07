import { Link, useLocation } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const NAV = [
  { to: '/', label: 'Catalog' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/upload', label: 'Upload' },
]

export default function Header() {
  const { pathname } = useLocation()

  return (
    <header
      className="h-16 flex items-center px-6 gap-8 shrink-0 sticky top-0 z-40"
      style={{
        background: 'oklch(1 0 0 / 80%)',
        backdropFilter: 'blur(20px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
        borderBottom: '1px solid oklch(0.91 0.007 80)',
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="w-7 h-7 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, oklch(0.52 0.22 270), oklch(0.38 0.18 290))' }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="1" width="5" height="5" rx="1.5" fill="white" fillOpacity="0.9"/>
            <rect x="8" y="1" width="5" height="5" rx="1.5" fill="white" fillOpacity="0.6"/>
            <rect x="1" y="8" width="5" height="5" rx="1.5" fill="white" fillOpacity="0.6"/>
            <rect x="8" y="8" width="5" height="5" rx="1.5" fill="white" fillOpacity="0.9"/>
          </svg>
        </div>
        <span className="text-sm font-semibold tracking-tight" style={{ color: 'oklch(0.18 0.01 260)' }}>
          Horizons <span style={{ color: 'oklch(0.52 0.22 270)' }}>DRB</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex items-center gap-1 flex-1">
        {NAV.map(({ to, label }) => {
          const active = pathname === to
          return (
            <Link
              key={to}
              to={to}
              className="px-3.5 py-1.5 text-sm font-medium transition-all duration-200"
              style={{
                borderRadius: '0.75rem',
                color: active ? 'oklch(0.46 0.21 270)' : 'oklch(0.52 0.015 260)',
                background: active ? 'oklch(0.46 0.21 270 / 0.09)' : 'transparent',
              }}
              onMouseEnter={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = 'oklch(0.94 0.006 80)'
              }}
              onMouseLeave={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'
              }}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <Avatar className="h-8 w-8 ring-2" style={{ '--tw-ring-color': 'oklch(0.46 0.21 270 / 0.2)' } as React.CSSProperties}>
        <AvatarImage src={undefined} />
        <AvatarFallback
          className="text-xs font-semibold"
          style={{ background: 'oklch(0.46 0.21 270 / 0.12)', color: 'oklch(0.46 0.21 270)' }}
        >
          P
        </AvatarFallback>
      </Avatar>
    </header>
  )
}
