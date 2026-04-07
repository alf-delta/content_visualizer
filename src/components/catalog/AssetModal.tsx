import { useEffect } from 'react'
import { useApp } from '@/store/AppContext'
import { getThumbnailGradient } from '@/store/mockData'
import RatioBar from './RatioBar'
import ReactionButtons from './ReactionButtons'
import CommentThread from './CommentThread'
import { formatDistanceToNow } from 'date-fns'
import type { Asset } from '@/types'

export default function AssetModal() {
  const { assets, activeAssetId, activeDesignerId, closeAsset, openAsset, toggleReaction } = useApp()

  const visibleAssets = assets.filter(a =>
    !a.archived && (activeDesignerId ? a.designer_id === activeDesignerId : true)
  )
  const currentIndex = visibleAssets.findIndex(a => a.id === activeAssetId)
  const asset = currentIndex !== -1 ? visibleAssets[currentIndex] : null

  // Keyboard navigation
  useEffect(() => {
    if (!asset) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { closeAsset(); return }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const next = visibleAssets[currentIndex + 1]
        if (next) openAsset(next.id)
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const prev = visibleAssets[currentIndex - 1]
        if (prev) openAsset(prev.id)
      }
      if (e.key === 'l' || e.key === 'L') toggleReaction(asset!.id, 'like')
      if (e.key === 'd' || e.key === 'D') toggleReaction(asset!.id, 'dislike')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [asset, currentIndex, visibleAssets, closeAsset, openAsset, toggleReaction])

  if (!asset) return null

  const typedAsset = asset as Asset & { _hue?: number }
  const likes = asset.reaction_counts?.likes ?? 0
  const dislikes = asset.reaction_counts?.dislikes ?? 0

  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < visibleAssets.length - 1

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50"
        style={{ background: 'oklch(0.12 0.006 260 / 0.60)', backdropFilter: 'blur(8px)' }}
        onClick={closeAsset}
      />

      {/* Modal */}
      <div
        className="fixed inset-4 z-50 flex overflow-hidden"
        style={{ borderRadius: '1.25rem', maxWidth: '1100px', maxHeight: '90vh', margin: 'auto' }}
      >
        {/* Left — image */}
        <div
          className="flex-1 relative flex items-center justify-center min-w-0"
          style={{ background: getThumbnailGradient(typedAsset) }}
        >
          {/* Nav arrows */}
          {hasPrev && (
            <button
              onClick={e => { e.stopPropagation(); openAsset(visibleAssets[currentIndex - 1].id) }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center transition-all"
              style={{
                borderRadius: '9999px',
                background: 'oklch(0.96 0.006 82 / 0.85)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3L5 8L10 13"/>
              </svg>
            </button>
          )}
          {hasNext && (
            <button
              onClick={e => { e.stopPropagation(); openAsset(visibleAssets[currentIndex + 1].id) }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center transition-all"
              style={{
                borderRadius: '9999px',
                background: 'oklch(0.96 0.006 82 / 0.85)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3L11 8L6 13"/>
              </svg>
            </button>
          )}

          {/* Counter */}
          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 mono px-3 py-1"
            style={{
              borderRadius: '9999px',
              background: 'oklch(0.12 0.006 260 / 0.55)',
              color: 'oklch(0.92 0.006 82)',
              backdropFilter: 'blur(6px)',
            }}
          >
            {currentIndex + 1} / {visibleAssets.length}
          </div>

          {/* Keyboard hints */}
          <div
            className="absolute bottom-4 right-4 mono px-2.5 py-1"
            style={{
              borderRadius: '0.5rem',
              background: 'oklch(0.12 0.006 260 / 0.45)',
              color: 'oklch(0.78 0.006 82)',
              backdropFilter: 'blur(6px)',
            }}
          >
            ← → navigate · L like · D dislike · Esc close
          </div>
        </div>

        {/* Right — info + comments */}
        <div
          className="w-80 shrink-0 flex flex-col overflow-hidden"
          style={{ background: 'oklch(0.955 0.007 82)' }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-5 py-4 shrink-0"
            style={{ borderBottom: '1px solid oklch(0.858 0.009 82)' }}
          >
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="text-sm font-semibold leading-tight truncate" style={{ color: 'oklch(0.12 0.006 260)' }}>
                {asset.title}
              </h2>
              <div className="flex items-center gap-2">
                <span className="mono">{asset.designer?.name}</span>
                <span className="mono">·</span>
                <span className="mono">{asset.type}</span>
              </div>
            </div>
            <button
              onClick={closeAsset}
              className="w-7 h-7 flex items-center justify-center shrink-0 ml-2 transition-colors"
              style={{ borderRadius: '0.5rem', background: 'oklch(0.895 0.009 82)', color: 'oklch(0.40 0.010 260)' }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2 2L10 10M10 2L2 10"/>
              </svg>
            </button>
          </div>

          {/* Metadata */}
          <div
            className="px-5 py-4 shrink-0 flex flex-col gap-3"
            style={{ borderBottom: '1px solid oklch(0.858 0.009 82)' }}
          >
            {/* Dimensions */}
            <div className="flex items-center justify-between">
              <span className="meta">Dimensions</span>
              <span className="mono">{asset.width} × {asset.height} px</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="meta">Uploaded</span>
              <span className="mono">{formatDistanceToNow(new Date(asset.created_at), { addSuffix: true })}</span>
            </div>

            {/* Ratio bar */}
            <RatioBar likes={likes} dislikes={dislikes} />

            {/* Reaction buttons */}
            <ReactionButtons
              likes={likes}
              dislikes={dislikes}
              myReaction={asset.my_reaction}
              onReact={type => toggleReaction(asset.id, type)}
            />

            {/* Download */}
            <button
              className="w-full flex items-center justify-center gap-2 text-xs font-medium py-2 transition-colors"
              style={{
                borderRadius: '0.625rem',
                border: '1px solid oklch(0.858 0.009 82)',
                color: 'oklch(0.36 0.009 260)',
                background: 'transparent',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6.5 1v8M3.5 6l3 3 3-3"/><line x1="1.5" y1="12" x2="11.5" y2="12"/>
              </svg>
              Download original
            </button>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <CommentThread assetId={asset.id} />
          </div>
        </div>
      </div>
    </>
  )
}
