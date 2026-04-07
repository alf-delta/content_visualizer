import { useMemo } from 'react'
import { useApp } from '@/store/AppContext'
import { getThumbnailGradient } from '@/store/mockData'
import type { Asset } from '@/types'

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div
      className="flex flex-col gap-2 p-5"
      style={{
        borderRadius: '1rem',
        background: 'oklch(0.958 0.007 82)',
        border: '1px solid oklch(0.858 0.009 82)',
      }}
    >
      <span className="meta">{label}</span>
      <span className="text-3xl font-bold tracking-tight" style={{ color: 'oklch(0.12 0.006 260)', lineHeight: 1 }}>
        {value}
      </span>
      {sub && <span className="mono">{sub}</span>}
    </div>
  )
}

function AssetRow({ asset, rank }: { asset: Asset & { _hue?: number }; rank: number }) {
  const likes = asset.reaction_counts?.likes ?? 0
  const dislikes = asset.reaction_counts?.dislikes ?? 0
  const total = likes + dislikes
  const ratio = total > 0 ? Math.round((likes / total) * 100) : 0

  return (
    <div className="flex items-center gap-3 py-3" style={{ borderBottom: '1px solid oklch(0.90 0.008 82)' }}>
      <span
        className="w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0"
        style={{
          borderRadius: '0.5rem',
          background: rank <= 3 ? 'oklch(0.12 0.006 260)' : 'oklch(0.895 0.009 82)',
          color: rank <= 3 ? 'oklch(0.96 0.006 82)' : 'oklch(0.46 0.010 260)',
        }}
      >
        {rank}
      </span>
      <div
        className="w-10 h-10 shrink-0 rounded-lg overflow-hidden"
        style={{ background: getThumbnailGradient(asset) }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold truncate" style={{ color: 'oklch(0.18 0.006 260)' }}>{asset.title}</p>
        <p className="mono truncate">{asset.designer?.name} · {asset.type}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="mono">↑ {likes}</span>
        <span
          className="mono font-semibold"
          style={{
            color: ratio > 70 ? 'oklch(0.50 0.14 145)' : ratio > 50 ? 'oklch(0.56 0.13 80)' : 'oklch(0.52 0.18 27)',
          }}
        >
          {ratio}%
        </span>
      </div>
    </div>
  )
}

function ActivityBar({ label, count, max }: { label: string; count: number; max: number }) {
  const w = max > 0 ? (count / max) * 100 : 0
  return (
    <div className="flex items-center gap-3">
      <span className="mono w-8 text-right shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'oklch(0.895 0.009 82)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${w}%`, background: 'oklch(0.46 0.21 270)' }}
        />
      </div>
      <span className="mono w-6 shrink-0">{count}</span>
    </div>
  )
}

export default function DashboardStats() {
  const { assets, comments, designers } = useApp()
  const active = assets.filter(a => !a.archived)

  const topByRating = useMemo(() => {
    return [...active]
      .filter(a => (a.reaction_counts?.likes ?? 0) + (a.reaction_counts?.dislikes ?? 0) > 0)
      .sort((a, b) => {
        const ra = (a.reaction_counts!.likes) / (a.reaction_counts!.likes + a.reaction_counts!.dislikes)
        const rb = (b.reaction_counts!.likes) / (b.reaction_counts!.likes + b.reaction_counts!.dislikes)
        return rb - ra
      })
      .slice(0, 5) as (Asset & { _hue?: number })[]
  }, [active])

  const topByComments = useMemo(() => {
    return [...active]
      .sort((a, b) => (b.comment_count ?? 0) - (a.comment_count ?? 0))
      .slice(0, 3) as (Asset & { _hue?: number })[]
  }, [active])

  // Designer stats
  const designerStats = useMemo(() => {
    return designers.map(d => {
      const da = active.filter(a => a.designer_id === d.id)
      const totalReactions = da.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0) + (a.reaction_counts?.dislikes ?? 0), 0)
      const likes = da.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0), 0)
      return {
        ...d,
        count: da.length,
        avgRatio: totalReactions > 0 ? Math.round((likes / totalReactions) * 100) : null,
      }
    }).sort((a, b) => b.count - a.count)
  }, [designers, active])

  // Activity last 7 days
  const weekActivity = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return d.toISOString().slice(0, 10)
    })
    return days.map(day => ({
      label: new Date(day).toLocaleDateString('en', { weekday: 'short' }).slice(0, 2),
      count: active.filter(a => a.created_at.slice(0, 10) === day).length,
    }))
  }, [active])
  const maxActivity = Math.max(...weekActivity.map(w => w.count), 1)

  const totalLikes = active.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0), 0)
  const totalVotes = active.reduce((s, a) => s + (a.reaction_counts?.likes ?? 0) + (a.reaction_counts?.dislikes ?? 0), 0)
  const overallRatio = totalVotes > 0 ? Math.round((totalLikes / totalVotes) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total assets" value={active.length} sub={`across ${designers.length} designers`} />
        <StatCard label="Total votes" value={totalVotes} sub={`${overallRatio}% positive`} />
        <StatCard label="Comments" value={comments.length} sub="across all assets" />
        <StatCard
          label="Top approval"
          value={topByRating[0] ? topByRating[0].title.slice(0, 16) + '…' : '—'}
          sub={topByRating[0] ? `${Math.round(((topByRating[0].reaction_counts?.likes ?? 0) / Math.max(1, (topByRating[0].reaction_counts?.likes ?? 0) + (topByRating[0].reaction_counts?.dislikes ?? 0))) * 100)}% positive` : 'No data yet'}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Top by rating */}
        <div
          className="col-span-2 p-5 flex flex-col gap-3"
          style={{ borderRadius: '1rem', background: 'oklch(0.958 0.007 82)', border: '1px solid oklch(0.858 0.009 82)' }}
        >
          <span className="meta">Top by approval</span>
          {topByRating.map((a, i) => <AssetRow key={a.id} asset={a} rank={i + 1} />)}
        </div>

        {/* Activity + designer breakdown */}
        <div className="flex flex-col gap-4">
          {/* 7-day activity */}
          <div
            className="p-5 flex flex-col gap-3"
            style={{ borderRadius: '1rem', background: 'oklch(0.958 0.007 82)', border: '1px solid oklch(0.858 0.009 82)' }}
          >
            <span className="meta">Uploads last 7 days</span>
            <div className="flex flex-col gap-2">
              {weekActivity.map(w => (
                <ActivityBar key={w.label} label={w.label} count={w.count} max={maxActivity} />
              ))}
            </div>
          </div>

          {/* Designer breakdown */}
          <div
            className="p-5 flex flex-col gap-3"
            style={{ borderRadius: '1rem', background: 'oklch(0.958 0.007 82)', border: '1px solid oklch(0.858 0.009 82)' }}
          >
            <span className="meta">By designer</span>
            {designerStats.map(d => (
              <div key={d.id} className="flex items-center justify-between py-1.5"
                style={{ borderBottom: '1px solid oklch(0.90 0.008 82)' }}>
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: 'oklch(0.895 0.009 82)', color: 'oklch(0.46 0.010 260)' }}
                  >
                    {d.name[0]}
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'oklch(0.22 0.006 260)' }}>{d.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="mono">{d.count} assets</span>
                  {d.avgRatio !== null && (
                    <span
                      className="mono font-semibold"
                      style={{ color: d.avgRatio > 70 ? 'oklch(0.50 0.14 145)' : d.avgRatio > 50 ? 'oklch(0.56 0.13 80)' : 'oklch(0.52 0.18 27)' }}
                    >
                      {d.avgRatio}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most discussed */}
      <div
        className="p-5 flex flex-col gap-3"
        style={{ borderRadius: '1rem', background: 'oklch(0.958 0.007 82)', border: '1px solid oklch(0.858 0.009 82)' }}
      >
        <span className="meta">Most discussed</span>
        <div className="grid grid-cols-3 gap-4">
          {topByComments.map(a => (
            <div key={a.id} className="flex items-center gap-3">
              <div
                className="w-12 h-12 shrink-0 rounded-xl"
                style={{ background: getThumbnailGradient(a) }}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: 'oklch(0.18 0.006 260)' }}>{a.title}</p>
                <p className="mono">{a.comment_count} comments</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
