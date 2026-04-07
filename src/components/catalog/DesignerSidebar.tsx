import { useApp } from '@/store/AppContext'
import { Link } from 'react-router-dom'
import type { AssetType } from '@/types'

const FILTERS: { label: string; value: AssetType | 'all'; icon: React.ReactNode }[] = [
  {
    label: 'All', value: 'all',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <rect x="1.5" y="1.5" width="4" height="4" rx="1"/>
        <rect x="8.5" y="1.5" width="4" height="4" rx="1"/>
        <rect x="1.5" y="8.5" width="4" height="4" rx="1"/>
        <rect x="8.5" y="8.5" width="4" height="4" rx="1"/>
      </svg>
    ),
  },
  {
    label: 'Banner', value: 'banner',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <rect x="1.5" y="3.5" width="11" height="7" rx="1.5"/>
        <line x1="4" y1="7" x2="10" y2="7"/>
      </svg>
    ),
  },
  {
    label: 'Post', value: 'post',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <rect x="3" y="1.5" width="8" height="11" rx="1.5"/>
        <line x1="5" y1="5" x2="9" y2="5"/>
        <line x1="5" y1="7" x2="9" y2="7"/>
        <line x1="5" y1="9" x2="7.5" y2="9"/>
      </svg>
    ),
  },
  {
    label: 'Story', value: 'story',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <rect x="4.5" y="1.5" width="5" height="11" rx="1.5"/>
      </svg>
    ),
  },
]

interface Props {
  activeFilter: AssetType | 'all'
  onFilterChange: (f: AssetType | 'all') => void
}

export default function DesignerSidebar({ activeFilter, onFilterChange }: Props) {
  const { designers, assets, activeDesignerId, setActiveDesigner } = useApp()

  // counts per designer
  const countsByDesigner = Object.fromEntries(
    designers.map(d => [
      d.id,
      assets.filter(a => a.designer_id === d.id && !a.archived).length,
    ])
  )

  // avg like ratio per designer
  function likeRatio(designerId: string) {
    const da = assets.filter(a => a.designer_id === designerId && !a.archived)
    if (!da.length) return null
    const total = da.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0) + (a.reaction_counts?.dislikes ?? 0), 0)
    const likes = da.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0), 0)
    return total > 0 ? Math.round((likes / total) * 100) : null
  }

  return (
    <aside
      className="w-56 shrink-0 flex flex-col overflow-y-auto py-4"
      style={{ borderRight: '1px solid oklch(0.84 0.010 82)', background: 'oklch(0.924 0.009 82)' }}
    >
      {/* Type filters */}
      <div className="px-3 flex flex-col gap-0.5">
        {FILTERS.map(f => {
          const active = activeFilter === f.value
          return (
            <button
              key={f.value}
              onClick={() => onFilterChange(f.value)}
              className="flex items-center gap-3 px-3 py-2.5 w-full text-left transition-colors duration-150"
              style={{
                borderRadius: '0.75rem',
                background: active ? 'oklch(0.12 0.006 260)' : 'transparent',
                color: active ? 'oklch(0.96 0.006 82)' : 'oklch(0.36 0.009 260)',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <span style={{ opacity: active ? 1 : 0.65 }}>{f.icon}</span>
              <span className="text-sm font-medium">{f.label}</span>
            </button>
          )
        })}
      </div>

      <div className="mx-4 my-3" style={{ height: '1px', background: 'oklch(0.84 0.010 82)' }} />

      {/* Upload link */}
      <div className="px-3 mb-3">
        <Link
          to="/upload"
          className="flex items-center gap-3 px-3 py-2.5 w-full text-left transition-colors duration-150"
          style={{ borderRadius: '0.75rem', color: 'oklch(0.36 0.009 260)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 10V3M4 6L7 3L10 6"/><line x1="2" y1="12" x2="12" y2="12"/>
          </svg>
          <span className="text-sm font-medium">Upload</span>
        </Link>
      </div>

      <div className="mx-4 mb-3" style={{ height: '1px', background: 'oklch(0.84 0.010 82)' }} />

      {/* Designers */}
      <div className="px-4 mb-2">
        <span className="meta">Designers</span>
      </div>

      <div className="px-3 flex flex-col gap-0.5">
        {designers.map(d => {
          const active = activeDesignerId === d.id
          const ratio = likeRatio(d.id)
          return (
            <button
              key={d.id}
              onClick={() => setActiveDesigner(d.id)}
              className="flex items-center gap-3 px-3 py-2.5 w-full text-left transition-colors duration-150"
              style={{
                borderRadius: '0.75rem',
                background: active ? 'oklch(0.12 0.006 260)' : 'transparent',
                color: active ? 'oklch(0.96 0.006 82)' : 'oklch(0.36 0.009 260)',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  background: active ? 'oklch(0.96 0.006 82 / 0.18)' : 'oklch(0.87 0.009 82)',
                  color: active ? 'oklch(0.96 0.006 82)' : 'oklch(0.46 0.010 260)',
                }}
              >
                {d.name[0]}
              </span>
              <div className="flex flex-col min-w-0 leading-tight flex-1">
                <span className="text-sm font-medium">{d.name}</span>
                <span className="mono" style={{ color: active ? 'oklch(0.72 0.006 82)' : 'oklch(0.55 0.008 260)' }}>
                  {countsByDesigner[d.id] ?? 0} assets{ratio !== null ? ` · ${ratio}%` : ''}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Bottom */}
      <div className="mt-auto px-4 pt-6">
        <div className="h-px mb-3" style={{ background: 'oklch(0.84 0.010 82)' }} />
        <p className="mono">Horizons Getaways</p>
        <p className="mono" style={{ color: 'oklch(0.62 0.007 82)' }}>Internal Review</p>
      </div>
    </aside>
  )
}
