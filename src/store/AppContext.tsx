import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { Asset, Comment, Notification, ReactionType } from '@/types'
import {
  MOCK_ASSETS, MOCK_COMMENTS, MOCK_NOTIFICATIONS, MOCK_DESIGNERS, CURRENT_USER,
} from './mockData'

// ── State shape ───────────────────────────────────────────────────────────

interface AppState {
  assets: Asset[]
  comments: Comment[]
  notifications: Notification[]
  activeDesignerId: string | null
  activeAssetId: string | null
}

interface AppContextValue extends AppState {
  currentUser: typeof CURRENT_USER
  designers: typeof MOCK_DESIGNERS
  // actions
  setActiveDesigner: (id: string | null) => void
  openAsset: (id: string) => void
  closeAsset: () => void
  toggleReaction: (assetId: string, type: ReactionType) => void
  addComment: (assetId: string, body: string) => void
  editComment: (commentId: string, body: string) => void
  deleteComment: (commentId: string) => void
  addAsset: (asset: Omit<Asset, 'id' | 'created_at' | 'updated_at' | 'reaction_counts' | 'comment_count' | 'my_reaction'>) => void
  archiveAsset: (id: string) => void
  markAllNotificationsRead: () => void
  markNotificationRead: (id: string) => void
}

// ── Context ───────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>(MOCK_ASSETS)
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS)
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)
  const [activeDesignerId, setActiveDesignerId] = useState<string | null>(MOCK_DESIGNERS[0].id)
  const [activeAssetId, setActiveAssetId] = useState<string | null>(null)

  const setActiveDesigner = useCallback((id: string | null) => setActiveDesignerId(id), [])

  const openAsset = useCallback((id: string) => setActiveAssetId(id), [])
  const closeAsset = useCallback(() => setActiveAssetId(null), [])

  const toggleReaction = useCallback((assetId: string, type: ReactionType) => {
    setAssets(prev => prev.map(a => {
      if (a.id !== assetId) return a
      const current = a.my_reaction
      const counts = { ...a.reaction_counts! }

      // remove old reaction
      if (current === 'like')    counts.likes    = Math.max(0, counts.likes - 1)
      if (current === 'dislike') counts.dislikes = Math.max(0, counts.dislikes - 1)

      // add new reaction (unless toggling same = cancel)
      const next = current === type ? null : type
      if (next === 'like')    counts.likes    += 1
      if (next === 'dislike') counts.dislikes += 1

      return { ...a, my_reaction: next, reaction_counts: counts }
    }))
  }, [])

  const addComment = useCallback((assetId: string, body: string) => {
    const comment: Comment = {
      id: `c-${Date.now()}`,
      asset_id: assetId,
      user_id: CURRENT_USER.id,
      body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profile: CURRENT_USER,
    }
    setComments(prev => [...prev, comment])
    setAssets(prev => prev.map(a =>
      a.id === assetId ? { ...a, comment_count: (a.comment_count ?? 0) + 1 } : a
    ))
  }, [])

  const editComment = useCallback((commentId: string, body: string) => {
    setComments(prev => prev.map(c =>
      c.id === commentId ? { ...c, body, updated_at: new Date().toISOString() } : c
    ))
  }, [])

  const deleteComment = useCallback((commentId: string) => {
    setComments(prev => {
      const c = prev.find(x => x.id === commentId)
      if (c) {
        setAssets(a => a.map(asset =>
          asset.id === c.asset_id ? { ...asset, comment_count: Math.max(0, (asset.comment_count ?? 1) - 1) } : asset
        ))
      }
      return prev.filter(x => x.id !== commentId)
    })
  }, [])

  const addAsset = useCallback((asset: Omit<Asset, 'id' | 'created_at' | 'updated_at' | 'reaction_counts' | 'comment_count' | 'my_reaction'>) => {
    const newAsset: Asset = {
      ...asset,
      id: `asset-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      reaction_counts: { likes: 0, dislikes: 0 },
      comment_count: 0,
      my_reaction: null,
    }
    setAssets(prev => [newAsset, ...prev])
  }, [])

  const archiveAsset = useCallback((id: string) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, archived: true } : a))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }, [])

  return (
    <AppContext.Provider value={{
      assets, comments, notifications,
      activeDesignerId, activeAssetId,
      currentUser: CURRENT_USER,
      designers: MOCK_DESIGNERS,
      setActiveDesigner, openAsset, closeAsset,
      toggleReaction, addComment, editComment, deleteComment,
      addAsset, archiveAsset,
      markAllNotificationsRead, markNotificationRead,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
