import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react'
import type { AssetType } from '@/types'
import { useApp } from '@/store/AppContext'
import { toast } from 'sonner'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']
const MAX_SIZE = 50 * 1024 * 1024 // 50MB

interface UploadFile {
  id: string
  file: File
  title: string
  type: AssetType
  previewUrl: string | null
  progress: number
  status: 'pending' | 'uploading' | 'done' | 'error'
}

export default function UploadZone() {
  const { designers, addAsset } = useApp()
  const [files, setFiles] = useState<UploadFile[]>([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function processFiles(rawFiles: File[]) {
    const valid: UploadFile[] = []
    for (const f of rawFiles) {
      if (!ACCEPTED.includes(f.type)) {
        toast.error(`${f.name}: unsupported format`)
        continue
      }
      if (f.size > MAX_SIZE) {
        toast.error(`${f.name}: exceeds 50 MB limit`)
        continue
      }
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : null
      valid.push({
        id: `${Date.now()}-${Math.random()}`,
        file: f,
        title: f.name.replace(/\.[^.]+$/, ''),
        type: 'banner',
        previewUrl: preview,
        progress: 0,
        status: 'pending',
      })
    }
    setFiles(prev => [...prev, ...valid])
  }

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    processFiles(Array.from(e.dataTransfer.files))
  }, [])

  const onDragOver = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(Array.from(e.target.files))
    e.target.value = ''
  }

  function updateFile(id: string, patch: Partial<UploadFile>) {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f))
  }

  function removeFile(id: string) {
    setFiles(prev => {
      const f = prev.find(x => x.id === id)
      if (f?.previewUrl) URL.revokeObjectURL(f.previewUrl)
      return prev.filter(x => x.id !== id)
    })
  }

  function simulateUpload(uf: UploadFile) {
    updateFile(uf.id, { status: 'uploading', progress: 0 })
    let p = 0
    const interval = setInterval(() => {
      p += Math.random() * 25 + 10
      if (p >= 100) {
        p = 100
        clearInterval(interval)
        updateFile(uf.id, { progress: 100, status: 'done' })
        // Add to store
        addAsset({
          designer_id: designers[0].id,
          title: uf.title,
          description: null,
          type: uf.type,
          gdrive_file_id: `mock-upload-${Date.now()}`,
          gdrive_thumbnail_url: uf.previewUrl,
          gdrive_full_url: null,
          width: 1200,
          height: 628,
          archived: false,
          designer: designers[0],
        })
        toast.success(`${uf.title} uploaded successfully`)
      } else {
        updateFile(uf.id, { progress: Math.min(p, 95) })
      }
    }, 200)
  }

  function uploadAll() {
    files.filter(f => f.status === 'pending').forEach(simulateUpload)
  }

  const pendingCount = files.filter(f => f.status === 'pending').length

  return (
    <div className="flex flex-col gap-6">
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className="flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-150 select-none"
        style={{
          borderRadius: '1.25rem',
          border: `2px dashed ${dragging ? 'oklch(0.46 0.21 270)' : 'oklch(0.80 0.010 82)'}`,
          background: dragging ? 'oklch(0.46 0.21 270 / 0.05)' : 'oklch(0.955 0.007 82)',
          padding: '3rem 2rem',
          minHeight: '180px',
        }}
      >
        <div
          className="w-12 h-12 flex items-center justify-center"
          style={{ borderRadius: '1rem', background: 'oklch(0.895 0.009 82)' }}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="oklch(0.46 0.010 260)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 14V4M7 8L11 4L15 8"/>
            <path d="M3 17h16"/>
            <path d="M6 17v1a2 2 0 002 2h6a2 2 0 002-2v-1"/>
          </svg>
        </div>
        <div className="text-center">
          <p className="text-sm font-medium" style={{ color: 'oklch(0.22 0.006 260)' }}>
            Drop files here or <span style={{ color: 'oklch(0.46 0.21 270)', textDecoration: 'underline' }}>browse</span>
          </p>
          <p className="mono mt-1">PNG, JPG, WEBP, SVG, PDF · max 50 MB each</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED.join(',')}
          onChange={onInputChange}
          className="hidden"
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>
              {files.length} file{files.length !== 1 ? 's' : ''} selected
            </span>
            {pendingCount > 0 && (
              <button
                onClick={uploadAll}
                className="text-xs font-semibold px-4 py-2 transition-colors"
                style={{
                  borderRadius: '0.625rem',
                  background: 'oklch(0.12 0.006 260)',
                  color: 'oklch(0.96 0.006 82)',
                }}
              >
                Upload all ({pendingCount})
              </button>
            )}
          </div>

          {files.map(uf => (
            <FileRow
              key={uf.id}
              file={uf}
              onUpdate={patch => updateFile(uf.id, patch)}
              onRemove={() => removeFile(uf.id)}
              onUpload={() => simulateUpload(uf)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const TYPE_OPTIONS: AssetType[] = ['banner', 'post', 'story', 'other']

function FileRow({
  file, onUpdate, onRemove, onUpload,
}: {
  file: UploadFile
  onUpdate: (p: Partial<UploadFile>) => void
  onRemove: () => void
  onUpload: () => void
}) {
  return (
    <div
      className="flex items-center gap-4 p-3"
      style={{
        borderRadius: '1rem',
        border: '1px solid',
        borderColor: file.status === 'done'
          ? 'oklch(0.72 0.12 145 / 0.5)'
          : file.status === 'error'
          ? 'oklch(0.72 0.18 27 / 0.5)'
          : 'oklch(0.858 0.009 82)',
        background: 'oklch(0.958 0.007 82)',
      }}
    >
      {/* Thumb */}
      <div
        className="w-14 h-14 shrink-0 overflow-hidden"
        style={{
          borderRadius: '0.625rem',
          background: 'oklch(0.895 0.009 82)',
        }}
      >
        {file.previewUrl ? (
          <img src={file.previewUrl} alt="" className="w-full h-full object-cover"/>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="mono" style={{ fontSize: '0.55rem' }}>PDF</span>
          </div>
        )}
      </div>

      {/* Fields */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <input
          value={file.title}
          onChange={e => onUpdate({ title: e.target.value })}
          disabled={file.status !== 'pending'}
          className="text-xs font-semibold w-full outline-none bg-transparent"
          style={{ color: 'oklch(0.18 0.006 260)', borderBottom: '1px solid oklch(0.84 0.010 82)', paddingBottom: '2px' }}
        />

        <div className="flex items-center gap-3">
          <select
            value={file.type}
            onChange={e => onUpdate({ type: e.target.value as AssetType })}
            disabled={file.status !== 'pending'}
            className="text-xs outline-none bg-transparent cursor-pointer"
            style={{ color: 'oklch(0.46 0.010 260)' }}
          >
            {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <span className="mono">{(file.file.size / 1024 / 1024).toFixed(1)} MB</span>
        </div>

        {/* Progress bar */}
        {file.status === 'uploading' || file.status === 'done' ? (
          <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'oklch(0.87 0.009 82)' }}>
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${file.progress}%`,
                background: file.status === 'done' ? 'oklch(0.55 0.14 145)' : 'oklch(0.52 0.21 270)',
              }}
            />
          </div>
        ) : null}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {file.status === 'pending' && (
          <button
            onClick={onUpload}
            className="text-xs font-medium px-3 py-1.5 transition-colors"
            style={{
              borderRadius: '0.5rem',
              background: 'oklch(0.12 0.006 260)',
              color: 'oklch(0.96 0.006 82)',
            }}
          >
            Upload
          </button>
        )}
        {file.status === 'done' && (
          <span className="mono" style={{ color: 'oklch(0.50 0.14 145)' }}>✓ Done</span>
        )}
        {file.status !== 'uploading' && (
          <button
            onClick={onRemove}
            className="w-6 h-6 flex items-center justify-center transition-colors"
            style={{ borderRadius: '0.5rem', color: 'oklch(0.60 0.008 260)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.895 0.009 82)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M1.5 1.5L9.5 9.5M9.5 1.5L1.5 9.5"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
