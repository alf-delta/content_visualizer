import { Router } from 'express'
import { db } from '../db'
import { requireAuth } from '../middleware/requireAuth'

const router = Router()

// ── GET /api/reactions?fileIds=id1,id2,id3
// Returns reactions for multiple files + the current user's reaction per file
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const fileIds = (req.query.fileIds as string)?.split(',').filter(Boolean) ?? []

    if (fileIds.length === 0) return res.json([])

    const { rows } = await db.query<{
      file_id: string
      likes: string
      dislikes: string
      my_reaction: string | null
    }>(`
      select
        r.file_id,
        count(*) filter (where r.type = 'like')    as likes,
        count(*) filter (where r.type = 'dislike') as dislikes,
        max(r.type) filter (where r.user_id = $2)  as my_reaction
      from reactions r
      where r.file_id = any($1::text[])
      group by r.file_id
    `, [fileIds, user.googleId])

    res.json(rows.map(r => ({
      fileId:     r.file_id,
      likes:      parseInt(r.likes),
      dislikes:   parseInt(r.dislikes),
      myReaction: r.my_reaction ?? null,
    })))
  } catch (err) {
    next(err)
  }
})

// ── POST /api/reactions
// Body: { fileId, type: 'like' | 'dislike' }
// Toggle: if same reaction exists → delete. If different → upsert.
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const { fileId, type } = req.body as { fileId: string; type: 'like' | 'dislike' }

    if (!fileId || !['like', 'dislike'].includes(type)) {
      return res.status(400).json({ error: 'Invalid payload' })
    }

    // Check existing
    const existing = await db.query(
      'select type from reactions where file_id = $1 and user_id = $2',
      [fileId, user.googleId]
    )

    if (existing.rows.length > 0 && existing.rows[0].type === type) {
      // Same reaction → cancel
      await db.query(
        'delete from reactions where file_id = $1 and user_id = $2',
        [fileId, user.googleId]
      )
      return res.json({ action: 'removed', myReaction: null })
    }

    // Upsert
    await db.query(`
      insert into reactions (file_id, user_id, type)
      values ($1, $2, $3)
      on conflict (file_id, user_id) do update set type = excluded.type, created_at = now()
    `, [fileId, user.googleId, type])

    res.json({ action: 'set', myReaction: type })
  } catch (err) {
    next(err)
  }
})

export default router
