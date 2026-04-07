import { Router } from 'express'
import { google } from 'googleapis'
import { requireAuth } from '../middleware/requireAuth'

const router = Router()

// Build an authenticated Drive client from the session user's tokens
function getDriveClient(user: Express.User) {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL,
  )
  oauth2.setCredentials({
    access_token:  user.accessToken,
    refresh_token: user.refreshToken,
  })
  return google.drive({ version: 'v3', auth: oauth2 })
}

// ── GET /api/drive/structure
// Returns the full folder tree under ROOT_FOLDER_ID:
//   [ { period, themes: [ { theme, designers: [ { designer, folderId } ] } ] } ]
router.get('/structure', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const drive = getDriveClient(user)
    const rootId = process.env.DRIVE_ROOT_FOLDER_ID!

    // Level 1: period folders
    const periods = await listFolders(drive, rootId)

    const structure = await Promise.all(periods.map(async period => {
      const themes = await listFolders(drive, period.id!)
      const themesWithDesigners = await Promise.all(themes.map(async theme => {
        const designers = await listFolders(drive, theme.id!)
        return { theme: theme.name, designers: designers.map(d => ({ designer: d.name, folderId: d.id! })) }
      }))
      return { period: period.name, periodId: period.id, themes: themesWithDesigners }
    }))

    res.json(structure)
  } catch (err) {
    next(err)
  }
})

// ── GET /api/drive/files?folderId=xxx
// Returns files in a folder with metadata + thumbnail URLs
router.get('/files', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const drive = getDriveClient(user)
    const { folderId, period, theme, designer } = req.query as Record<string, string>

    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
      fields: 'files(id, name, mimeType, thumbnailLink, webViewLink, webContentLink, imageMediaMetadata, createdTime, modifiedTime, size, owners)',
      orderBy: 'createdTime desc',
      pageSize: 100,
    })

    const files = (response.data.files ?? []).map(f => ({
      id:            f.id,
      name:          f.name,
      mimeType:      f.mimeType,
      thumbnailUrl:  f.thumbnailLink ?? null,
      viewUrl:       f.webViewLink ?? null,
      downloadUrl:   f.webContentLink ?? null,
      width:         f.imageMediaMetadata?.width ?? null,
      height:        f.imageMediaMetadata?.height ?? null,
      createdAt:     f.createdTime,
      modifiedAt:    f.modifiedTime,
      size:          f.size ? parseInt(f.size) : null,
      // context from folder path
      period:   period   ?? null,
      theme:    theme    ?? null,
      designer: designer ?? null,
    }))

    res.json(files)
  } catch (err) {
    next(err)
  }
})

// ── GET /api/drive/thumbnail?fileId=xxx
// Proxies the thumbnail image (avoids CORS issues with Drive thumbnail URLs)
router.get('/thumbnail', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const drive = getDriveClient(user)
    const { fileId } = req.query as { fileId: string }

    const response = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    )

    res.setHeader('Content-Type', response.headers['content-type'] ?? 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    ;(response.data as NodeJS.ReadableStream).pipe(res)
  } catch (err) {
    next(err)
  }
})

// ── GET /api/drive/search?q=xxx
router.get('/search', requireAuth, async (req, res, next) => {
  try {
    const user = req.user as Express.User
    const drive = getDriveClient(user)
    const { q, rootId } = req.query as { q: string; rootId?: string }

    const folderId = rootId ?? process.env.DRIVE_ROOT_FOLDER_ID!

    const response = await drive.files.list({
      q: `fullText contains '${q.replace(/'/g, "\\'")}' and '${folderId}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, thumbnailLink, webViewLink, createdTime)',
      pageSize: 30,
    })

    res.json(response.data.files ?? [])
  } catch (err) {
    next(err)
  }
})

// ── Helper ────────────────────────────────────────────────────────────────

async function listFolders(drive: ReturnType<typeof google.drive>, parentId: string) {
  const res = await drive.files.list({
    q: `'${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id, name)',
    orderBy: 'name',
  })
  return res.data.files ?? [] as { id: string; name: string }[]
}

export default router
