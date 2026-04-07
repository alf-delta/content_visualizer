import { useState, useRef, useEffect } from 'react'
import { useApp } from '@/store/AppContext'
import { formatDistanceToNow } from 'date-fns'

export default function NotificationBell() {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const unread = notifications.filter(n => !n.read).length

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="relative w-7 h-7 flex items-center justify-center transition-colors"
        style={{
          borderRadius: '0.5rem',
          border: '1px solid oklch(0.84 0.010 82)',
          background: open ? 'oklch(0.895 0.009 82)' : 'oklch(0.958 0.007 82)',
          color: 'oklch(0.40 0.010 260)',
        }}
      >
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M6.5 1.5a4 4 0 014 4v2.5l1 1.5H1.5L2.5 8V5.5a4 4 0 014-4z"/>
          <path d="M5.5 11.5a1 1 0 002 0"/>
        </svg>
        {unread > 0 && (
          <span
            className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-white"
            style={{
              borderRadius: '9999px',
              background: 'oklch(0.56 0.18 27)',
              fontSize: '0.5rem',
              fontWeight: 700,
            }}
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 flex flex-col overflow-hidden z-50"
          style={{
            borderRadius: '1rem',
            background: 'oklch(0.958 0.007 82)',
            border: '1px solid oklch(0.858 0.009 82)',
            boxShadow: '0 8px 32px oklch(0.12 0.006 260 / 0.12)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid oklch(0.858 0.009 82)' }}
          >
            <span className="text-xs font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>
              Notifications
              {unread > 0 && (
                <span
                  className="ml-2 px-1.5 py-0.5 rounded-full mono"
                  style={{ background: 'oklch(0.56 0.18 27 / 0.12)', color: 'oklch(0.52 0.18 27)' }}
                >
                  {unread} new
                </span>
              )}
            </span>
            {unread > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="mono"
                style={{ color: 'oklch(0.46 0.21 270)', textDecoration: 'underline' }}
              >
                mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="mono text-center py-8" style={{ color: 'oklch(0.60 0.008 260)' }}>
                No notifications
              </p>
            )}
            {notifications.map(n => (
              <div
                key={n.id}
                className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors"
                style={{
                  borderBottom: '1px solid oklch(0.90 0.008 82)',
                  background: n.read ? 'transparent' : 'oklch(0.46 0.21 270 / 0.04)',
                }}
                onClick={() => markNotificationRead(n.id)}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = n.read ? 'transparent' : 'oklch(0.46 0.21 270 / 0.04)' }}
              >
                {/* Icon */}
                <div
                  className="w-7 h-7 flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    borderRadius: '0.5rem',
                    background: n.type === 'new_comment' ? 'oklch(0.46 0.21 270 / 0.12)' : 'oklch(0.55 0.14 145 / 0.12)',
                    color: n.type === 'new_comment' ? 'oklch(0.46 0.21 270)' : 'oklch(0.50 0.14 145)',
                  }}
                >
                  {n.type === 'new_comment' ? (
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                      <path d="M1 1h9v7H6L4 10V8H1V1z" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5.5 8V3M3 5.5L5.5 3L8 5.5"/><line x1="1.5" y1="10" x2="9.5" y2="10"/>
                    </svg>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs leading-snug" style={{ color: 'oklch(0.22 0.006 260)' }}>
                    {n.type === 'new_comment' ? 'New comment on ' : 'New upload: '}
                    <span className="font-semibold">{n.asset?.title}</span>
                  </p>
                  <p className="mono mt-0.5">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </p>
                </div>

                {!n.read && (
                  <div
                    className="w-2 h-2 rounded-full shrink-0 mt-1"
                    style={{ background: 'oklch(0.52 0.18 27)' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
