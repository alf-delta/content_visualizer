import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import type { Comment } from '@/types'
import { useApp } from '@/store/AppContext'

function CommentItem({ comment }: { comment: Comment }) {
  const { currentUser, editComment, deleteComment } = useApp()
  const isOwn = comment.user_id === currentUser.id
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(comment.body)
  const [confirmDelete, setConfirmDelete] = useState(false)

  function save() {
    if (draft.trim()) editComment(comment.id, draft.trim())
    setEditing(false)
  }

  const initials = (comment.profile?.display_name ?? '?').slice(0, 1).toUpperCase()

  return (
    <div className="flex gap-3 group/comment">
      {/* Avatar */}
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
        style={{ background: 'oklch(0.87 0.009 82)', color: 'oklch(0.40 0.010 260)' }}
      >
        {initials}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-xs font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>
            {comment.profile?.display_name ?? 'Unknown'}
          </span>
          <span className="mono">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
          {comment.updated_at !== comment.created_at && (
            <span className="mono" style={{ color: 'oklch(0.68 0.006 82)' }}>(edited)</span>
          )}
        </div>

        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              autoFocus
              rows={2}
              className="w-full text-xs resize-none outline-none p-2"
              style={{
                borderRadius: '0.5rem',
                border: '1px solid oklch(0.74 0.010 260)',
                background: 'oklch(0.97 0.005 82)',
                color: 'oklch(0.18 0.006 260)',
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save() }
                if (e.key === 'Escape') { setEditing(false); setDraft(comment.body) }
              }}
            />
            <div className="flex gap-2">
              <button onClick={save} className="text-xs font-medium px-2.5 py-1 rounded-lg"
                style={{ background: 'oklch(0.12 0.006 260)', color: 'oklch(0.96 0.006 82)' }}>
                Save
              </button>
              <button onClick={() => { setEditing(false); setDraft(comment.body) }}
                className="text-xs font-medium px-2.5 py-1 rounded-lg"
                style={{ background: 'oklch(0.895 0.009 82)', color: 'oklch(0.36 0.009 260)' }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs leading-relaxed" style={{ color: 'oklch(0.30 0.008 260)' }}>
            {comment.body}
          </p>
        )}

        {/* Actions */}
        {isOwn && !editing && (
          <div className="flex gap-3 mt-1 opacity-0 group-hover/comment:opacity-100 transition-opacity">
            <button onClick={() => setEditing(true)}
              className="mono hover:underline" style={{ color: 'oklch(0.50 0.010 260)' }}>
              edit
            </button>
            {confirmDelete ? (
              <span className="flex items-center gap-2">
                <span className="mono" style={{ color: 'oklch(0.56 0.18 27)' }}>Delete?</span>
                <button onClick={() => deleteComment(comment.id)}
                  className="mono" style={{ color: 'oklch(0.56 0.18 27)', textDecoration: 'underline' }}>yes</button>
                <button onClick={() => setConfirmDelete(false)}
                  className="mono" style={{ color: 'oklch(0.50 0.010 260)', textDecoration: 'underline' }}>no</button>
              </span>
            ) : (
              <button onClick={() => setConfirmDelete(true)}
                className="mono hover:underline" style={{ color: 'oklch(0.56 0.18 27)' }}>
                delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function CommentInput({ assetId }: { assetId: string }) {
  const { addComment } = useApp()
  const [body, setBody] = useState('')

  function submit() {
    if (!body.trim()) return
    addComment(assetId, body.trim())
    setBody('')
  }

  return (
    <div className="flex flex-col gap-2 pt-3" style={{ borderTop: '1px solid oklch(0.855 0.009 82)' }}>
      <textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        placeholder="Add a comment…"
        rows={2}
        className="w-full text-xs resize-none outline-none p-3"
        style={{
          borderRadius: '0.75rem',
          border: '1px solid oklch(0.855 0.009 82)',
          background: 'oklch(0.97 0.005 82)',
          color: 'oklch(0.18 0.006 260)',
          lineHeight: 1.5,
        }}
        onFocus={e => { (e.target as HTMLElement).style.borderColor = 'oklch(0.74 0.010 260)' }}
        onBlur={e => { (e.target as HTMLElement).style.borderColor = 'oklch(0.855 0.009 82)' }}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
        }}
      />
      <div className="flex items-center justify-between">
        <span className="mono">Enter to send · Shift+Enter for newline</span>
        <button
          onClick={submit}
          disabled={!body.trim()}
          className="text-xs font-semibold px-3 py-1.5 transition-opacity"
          style={{
            borderRadius: '0.625rem',
            background: 'oklch(0.12 0.006 260)',
            color: 'oklch(0.96 0.006 82)',
            opacity: body.trim() ? 1 : 0.4,
          }}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default function CommentThread({ assetId }: { assetId: string }) {
  const { comments } = useApp()
  const thread = comments.filter(c => c.asset_id === assetId)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold" style={{ color: 'oklch(0.18 0.006 260)' }}>
          Comments
        </span>
        {thread.length > 0 && (
          <span
            className="mono px-1.5 py-0.5"
            style={{ borderRadius: '9999px', background: 'oklch(0.895 0.009 82)' }}
          >
            {thread.length}
          </span>
        )}
      </div>

      {thread.length === 0 && (
        <p className="mono text-center py-4" style={{ color: 'oklch(0.60 0.008 260)' }}>
          No comments yet. Be the first.
        </p>
      )}

      <div className="flex flex-col gap-4">
        {thread.map(c => <CommentItem key={c.id} comment={c} />)}
      </div>

      <CommentInput assetId={assetId} />
    </div>
  )
}
