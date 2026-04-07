import { useState, useMemo } from 'react'
import { useApp } from '@/store/AppContext'
import type { AssetType } from '@/types'
import DesignerSidebar from '@/components/catalog/DesignerSidebar'
import AssetCard from '@/components/catalog/AssetCard'
import AssetModal from '@/components/catalog/AssetModal'
import CardSkeleton from '@/components/ui/CardSkeleton'
import type { Asset } from '@/types'

type SortKey = 'date' | 'rating' | 'comments'

export default function CatalogPage() {
  const { assets, activeDesignerId, activeAssetId } = useApp()
  const [filter, setFilter] = useState<AssetType | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('date')
  const [loading] = useState(false)

  const visible = useMemo(() => {
    let list = assets.filter(a =>
      !a.archived &&
      (activeDesignerId ? a.designer_id === activeDesignerId : true) &&
      (filter === 'all' || a.type === filter)
    )
    if (sort === 'date')    list = list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    if (sort === 'rating')  list = list.sort((a, b) => {
      const ra = (a.reaction_counts?.likes ?? 0) / Math.max(1, (a.reaction_counts?.likes ?? 0) + (a.reaction_counts?.dislikes ?? 0))
      const rb = (b.reaction_counts?.likes ?? 0) / Math.max(1, (b.reaction_counts?.likes ?? 0) + (b.reaction_counts?.dislikes ?? 0))
      return rb - ra
    })
    if (sort === 'comments') list = list.sort((a, b) => (b.comment_count ?? 0) - (a.comment_count ?? 0))
    return list
  }, [assets, activeDesignerId, filter, sort])

  const latestAsset = [...assets].sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )[0] as (Asset & { _hue?: number }) | undefined

  return (
    <>
      <div className="flex flex-1 overflow-hidden">
        <DesignerSidebar activeFilter={filter} onFilterChange={setFilter} />

        <main className="flex-1 relative overflow-y-auto" style={{ background: 'oklch(0.924 0.009 82)' }}>
          {/* Sticky top strip */}
          <div
            className="flex items-center gap-4 px-6 py-3 sticky top-0 z-20"
            style={{
              borderBottom: '1px solid oklch(0.84 0.010 82)',
              background: 'oklch(0.924 0.009 82 / 0.92)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <span className="text-sm font-semibold" style={{ color: 'oklch(0.12 0.006 260)' }}>
              {activeDesignerId
                ? assets.find(a => a.designer_id === activeDesignerId)?.designer?.name ?? 'Designer'
                : 'All designers'}
            </span>
            <span className="mono">/</span>
            <span className="meta">{filter === 'all' ? 'All types' : filter}</span>
            <div className="flex-1" />

            {/* Sort */}
            <div className="flex items-center gap-1">
              {(['date', 'rating', 'comments'] as SortKey[]).map(s => (
                <button
                  key={s}
                  onClick={() => setSort(s)}
                  className="mono px-2.5 py-1 transition-colors"
                  style={{
                    borderRadius: '0.5rem',
                    background: sort === s ? 'oklch(0.12 0.006 260)' : 'transparent',
                    color: sort === s ? 'oklch(0.96 0.006 82)' : 'oklch(0.50 0.010 260)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            <span className="mono">{visible.length} assets</span>
          </div>

          {/* Grid */}
          <div
            className="p-6"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}
          >
            {loading
              ? Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)
              : visible.length === 0
              ? (
                <div className="col-span-full flex flex-col items-center justify-center py-24 gap-3">
                  <div
                    className="w-12 h-12 flex items-center justify-center"
                    style={{ borderRadius: '1rem', background: 'oklch(0.895 0.009 82)' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="oklch(0.60 0.008 260)" strokeWidth="1.4">
                      <circle cx="10" cy="10" r="7"/>
                      <path d="M10 7v4M10 13h.01" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'oklch(0.36 0.009 260)' }}>No assets found</p>
                  <p className="mono">Try a different filter or designer</p>
                </div>
              )
              : visible.map(a => <AssetCard key={a.id} asset={a as Asset & { _hue?: number }} />)
            }
          </div>

          {/* Latest upload panel */}
          {latestAsset && !activeAssetId && (
            <div
              className="fixed bottom-10 right-6 w-52 flex flex-col overflow-hidden z-20"
              style={{
                borderRadius: '1rem',
                background: 'oklch(0.12 0.006 260)',
                border: '1px solid oklch(0.22 0.008 260)',
                boxShadow: '0 8px 32px oklch(0.12 0.006 260 / 0.22)',
              }}
            >
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{ borderBottom: '1px solid oklch(0.22 0.008 260)' }}
              >
                <span className="meta" style={{ color: 'oklch(0.60 0.007 82)' }}>Latest upload</span>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="oklch(0.60 0.007 82)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 8L8 2M5 2h3v3"/>
                </svg>
              </div>
              <div
                className="w-full aspect-video"
                style={{ background: `linear-gradient(135deg, oklch(0.32 0.06 ${latestAsset._hue ?? 200}), oklch(0.22 0.09 ${(latestAsset._hue ?? 200) + 40}))` }}
              />
              <div className="px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'oklch(0.92 0.006 82)', letterSpacing: '0.06em' }}>
                  {latestAsset.title}
                </p>
                <p className="mono mt-1" style={{ color: 'oklch(0.60 0.007 82)' }}>
                  {latestAsset.designer?.name} · {latestAsset.type}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {activeAssetId && <AssetModal />}
    </>
  )
}
