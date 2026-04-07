import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import NotificationBell from './NotificationBell'
import { useApp } from '@/store/AppContext'

function LiveClock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="mono">
      {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} GMT
    </span>
  )
}

const NAV = [
  { to: '/', label: 'Catalog' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/upload', label: 'Upload' },
]

export default function TopBar() {
  const { pathname } = useLocation()
  const { currentUser } = useApp()

  return (
    <header
      className="h-10 flex items-center px-6 gap-6 shrink-0"
      style={{ borderBottom: '1px solid oklch(0.84 0.010 82)', background: 'oklch(0.934 0.009 82)' }}
    >
      <Link to="/" className="text-xs font-bold tracking-widest uppercase" style={{ color: 'oklch(0.12 0.006 260)' }}>
        Horizons <span style={{ fontWeight: 400, color: 'oklch(0.52 0.010 260)' }}>DRB</span>
      </Link>

      <div className="w-px h-4 shrink-0" style={{ background: 'oklch(0.84 0.010 82)' }} />

      <div className="flex items-center gap-5 flex-1">
        <LiveClock />
      </div>

      <nav className="flex items-center gap-1">
        {NAV.map(({ to, label }) => {
          const active = pathname === to
          return (
            <Link
              key={to}
              to={to}
              className="meta px-3 py-1.5 transition-colors"
              style={{
                borderRadius: '0.5rem',
                color: active ? 'oklch(0.12 0.006 260)' : 'oklch(0.46 0.010 260)',
                background: active ? 'oklch(0.895 0.009 82)' : 'transparent',
                fontWeight: active ? 600 : 400,
              }}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="w-px h-4 shrink-0" style={{ background: 'oklch(0.84 0.010 82)' }} />

      <div className="flex items-center gap-2">
        <NotificationBell />

        <div
          className="w-7 h-7 flex items-center justify-center"
          style={{
            borderRadius: '0.5rem',
            border: '1px solid oklch(0.84 0.010 82)',
            background: 'oklch(0.958 0.007 82)',
          }}
        >
          <span style={{ fontSize: '0.55rem', fontWeight: 700, color: 'oklch(0.22 0.006 260)' }}>
            {currentUser.display_name[0]}
          </span>
        </div>
      </div>
    </header>
  )
}
