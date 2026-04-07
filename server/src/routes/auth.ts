import { Router } from 'express'
import passport from 'passport'

const router = Router()

// Kick off Google OAuth
router.get('/google',
  passport.authenticate('google', {
    scope: [
      'profile',
      'email',
      'https://www.googleapis.com/auth/drive.readonly',
    ],
    accessType: 'offline',
    prompt: 'consent',
  })
)

// OAuth callback
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=auth' }),
  (_req, res) => {
    res.redirect('/')
  }
)

// Current user
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json(null)
  const user = req.user as Express.User
  res.json(user)
})

// Logout
router.post('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err)
    req.session.destroy(() => {
      res.clearCookie('connect.sid')
      res.json({ ok: true })
    })
  })
})

export default router
