import UploadZone from '@/components/upload/UploadZone'
import { useApp } from '@/store/AppContext'
import { getThumbnailGradient } from '@/store/mockData'
import { formatDistanceToNow } from 'date-fns'
import type { Asset } from '@/types'

export default function UploadPage() {
  const { assets, currentUser, archiveAsset, designers } = useApp()
  const myDesigner = designers.find(d => d.name.toLowerCase() === currentUser.display_name.toLowerCase())
  const myAssets = assets
    .filter(a => !a.archived && (myDesigner ? a.designer_id === myDesigner.id : true))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <main className="flex-1 overflow-y-auto p-8" style={{ background: 'oklch(0.924 0.009 82)' }}>
      <div className="max-w-3xl mx-auto flex flex-col gap-8">

        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold tracking-tight" style={{ color: 'oklch(0.12 0.006 260)' }}>
            Upload assets
          </h1>
          <p className="text-sm" style={{ color: 'oklch(0.50 0.010 260)' }}>
            Drag & drop or browse — files will be uploaded to Google Drive and indexed here.
          </p>
        </div>

        <UploadZone />

        {/* My assets */}
        {myAssets.length > 0 && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>
                My assets
              </span>
              <span
                className="mono px-1.5 py-0.5"
                style={{ borderRadius: '9999px', background: 'oklch(0.895 0.009 82)' }}
              >
                {myAssets.length}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {myAssets.map(a => (
                <MyAssetRow key={a.id} asset={a as Asset & { _hue?: number }} onArchive={() => archiveAsset(a.id)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function MyAssetRow({ asset, onArchive }: { asset: Asset & { _hue?: number }; onArchive: () => void }) {
  const likes = asset.reaction_counts?.likes ?? 0
  const dislikes = asset.reaction_counts?.dislikes ?? 0
  const total = likes + dislikes
  const ratio = total > 0 ? Math.round((likes / total) * 100) : null

  return (
    <div
      className="flex items-center gap-4 p-3 group"
      style={{
        borderRadius: '1rem',
        background: 'oklch(0.958 0.007 82)',
        border: '1px solid oklch(0.858 0.009 82)',
      }}
    >
      <div
        className="w-12 h-12 shrink-0 rounded-xl"
        style={{ background: getThumbnailGradient(asset) }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>{asset.title}</p>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="mono">{asset.type}</span>
          <span className="mono">{formatDistanceToNow(new Date(asset.created_at), { addSuffix: true })}</span>
          {ratio !== null && (
            <span
              className="mono font-semibold"
              style={{ color: ratio > 70 ? 'oklch(0.50 0.14 145)' : ratio > 50 ? 'oklch(0.56 0.13 80)' : 'oklch(0.52 0.18 27)' }}
            >
              {ratio}% approval
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="mono">↑ {likes} ↓ {dislikes}</span>
        <span className="mono">{asset.comment_count ?? 0} comments</span>
        <button
          onClick={onArchive}
          className="opacity-0 group-hover:opacity-100 transition-opacity mono px-2.5 py-1"
          style={{
            borderRadius: '0.5rem',
            border: '1px solid oklch(0.72 0.18 27 / 0.4)',
            color: 'oklch(0.52 0.18 27)',
          }}
        >
          archive
        </button>
      </div>
    </div>
  )
}
