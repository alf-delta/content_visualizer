import type { Asset } from '@/types'
import { getThumbnailGradient } from '@/store/mockData'
import { useApp } from '@/store/AppContext'
import RatioBar from './RatioBar'
import ReactionButtons from './ReactionButtons'
import { formatDistanceToNow } from 'date-fns'

interface AssetCardProps {
  asset: Asset & { _hue?: number }
}

const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  banner: { bg: 'oklch(0.88 0.06 200 / 0.22)', color: 'oklch(0.38 0.12 200)' },
  post:   { bg: 'oklch(0.88 0.06 145 / 0.22)', color: 'oklch(0.38 0.12 145)' },
  story:  { bg: 'oklch(0.88 0.06 270 / 0.20)', color: 'oklch(0.42 0.16 270)' },
  other:  { bg: 'oklch(0.88 0.02 82  / 0.30)', color: 'oklch(0.42 0.008 260)' },
}

export default function AssetCard({ asset }: AssetCardProps) {
  const { openAsset, toggleReaction } = useApp()
  const tc = TYPE_COLORS[asset.type] ?? TYPE_COLORS.other
  const likes = asset.reaction_counts?.likes ?? 0
  const dislikes = asset.reaction_counts?.dislikes ?? 0

  return (
    <div
      onClick={() => openAsset(asset.id)}
      className="flex flex-col overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 group"
      style={{
        borderRadius: '1rem',
        background: 'oklch(0.958 0.007 82)',
        border: '1px solid oklch(0.858 0.009 82)',
        boxShadow: '0 1px 3px oklch(0.12 0.006 260 / 0.04), 0 4px 14px oklch(0.12 0.006 260 / 0.05)',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = '0 2px 8px oklch(0.12 0.006 260 / 0.06), 0 12px 32px oklch(0.12 0.006 260 / 0.09)'
        el.style.borderColor = 'oklch(0.74 0.010 260)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = '0 1px 3px oklch(0.12 0.006 260 / 0.04), 0 4px 14px oklch(0.12 0.006 260 / 0.05)'
        el.style.borderColor = 'oklch(0.858 0.009 82)'
      }}
    >
      {/* Thumbnail */}
      <div
        className="w-full aspect-[4/3] relative overflow-hidden"
        style={{ background: getThumbnailGradient(asset) }}
      >
        {/* Type pill */}
        <div
          className="absolute top-2.5 left-2.5 mono px-2 py-0.5"
          style={{ borderRadius: '9999px', background: tc.bg, color: tc.color, backdropFilter: 'blur(6px)' }}
        >
          {asset.type}
        </div>

        {/* Comment count */}
        {(asset.comment_count ?? 0) > 0 && (
          <div
            className="absolute top-2.5 right-2.5 mono px-2 py-0.5 flex items-center gap-1"
            style={{
              borderRadius: '9999px',
              background: 'oklch(0.934 0.009 82 / 0.80)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M1 1h7v5.5H5L3 8V6.5H1V1z" strokeLinejoin="round"/>
            </svg>
            {asset.comment_count}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-3.5 py-3 flex flex-col gap-2.5" style={{ borderTop: '1px solid oklch(0.858 0.009 82)' }}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold leading-snug" style={{ color: 'oklch(0.15 0.006 260)' }}>
            {asset.title}
          </p>
          <span className="mono shrink-0" style={{ color: 'oklch(0.60 0.008 260)' }}>
            {formatDistanceToNow(new Date(asset.created_at), { addSuffix: false })}
          </span>
        </div>

        <RatioBar likes={likes} dislikes={dislikes} />

        <div onClick={e => e.stopPropagation()}>
          <ReactionButtons
            likes={likes}
            dislikes={dislikes}
            myReaction={asset.my_reaction}
            onReact={type => toggleReaction(asset.id, type)}
            size="sm"
          />
        </div>
      </div>
    </div>
  )
}
