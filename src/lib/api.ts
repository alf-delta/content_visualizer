// ── Base ──────────────────────────────────────────────────────────────────
// In dev: Vite proxies /api → http://localhost:3000
// In prod: same origin, no proxy needed

const BASE = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? res.statusText)
  }
  return res.json()
}

// ── Auth ──────────────────────────────────────────────────────────────────

export const auth = {
  me: () => request<ApiUser | null>('/auth/me'),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  loginUrl: () => `${BASE}/auth/google`,
}

// ── Drive ─────────────────────────────────────────────────────────────────

export const drive = {
  structure: () => request<DriveStructure[]>('/drive/structure'),

  files: (folderId: string, context: { period?: string; theme?: string; designer?: string }) => {
    const params = new URLSearchParams({ folderId, ...context })
    return request<DriveFile[]>(`/drive/files?${params}`)
  },

  thumbnailUrl: (fileId: string) => `${BASE}/drive/thumbnail?fileId=${fileId}`,
}

// ── Reactions ─────────────────────────────────────────────────────────────

export const reactions = {
  get: (fileIds: string[]) =>
    request<ReactionRecord[]>(`/reactions?fileIds=${fileIds.join(',')}`),

  toggle: (fileId: string, type: 'like' | 'dislike') =>
    request<{ action: string; myReaction: 'like' | 'dislike' | null }>('/reactions', {
      method: 'POST',
      body: JSON.stringify({ fileId, type }),
    }),
}

// ── Types ──────────────────────────────────────────────────────────────────

export interface ApiUser {
  googleId:    string
  email:       string
  displayName: string
  avatarUrl:   string | null
}

export interface DriveStructure {
  period:   string
  periodId: string
  themes: {
    theme: string
    designers: { designer: string; folderId: string }[]
  }[]
}

export interface DriveFile {
  id:          string
  name:        string
  mimeType:    string
  thumbnailUrl: string | null
  viewUrl:     string | null
  downloadUrl: string | null
  width:       number | null
  height:      number | null
  createdAt:   string
  modifiedAt:  string
  size:        number | null
  period:      string | null
  theme:       string | null
  designer:    string | null
}

export interface ReactionRecord {
  fileId:     string
  likes:      number
  dislikes:   number
  myReaction: 'like' | 'dislike' | null
}
