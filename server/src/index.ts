import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import passport from 'passport'
import cors from 'cors'
import path from 'path'
import { db, initSchema } from './db'
import { setupPassport } from './auth'
import authRouter from './routes/auth'
import driveRouter from './routes/drive'
import reactionsRouter from './routes/reactions'

const app = express()
const PORT = process.env.PORT ?? 3000
const isProd = process.env.NODE_ENV === 'production'

// ── Middleware ────────────────────────────────────────────────────────────

app.use(express.json())

app.use(cors({
  origin: isProd ? false : 'http://localhost:5173',
  credentials: true,
}))

// Session backed by Postgres
const PgStore = connectPgSimple(session)
app.use(session({
  store: new PgStore({ pool: db, tableName: 'session' }),
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProd,
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  },
}))

setupPassport()
app.use(passport.initialize())
app.use(passport.session())

// ── API Routes ────────────────────────────────────────────────────────────

app.use('/api/auth',      authRouter)
app.use('/api/drive',     driveRouter)
app.use('/api/reactions', reactionsRouter)

// ── Serve React build in production ──────────────────────────────────────

if (isProd) {
  const distPath = path.join(__dirname, '../../dist')
  app.use(express.static(distPath))
  // SPA fallback
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// ── Error handler ─────────────────────────────────────────────────────────

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: err.message })
})

// ── Start ──────────────────────────────────────────────────────────────────

async function start() {
  await initSchema()
  app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`)
  })
}

start().catch(err => {
  console.error('Failed to start:', err)
  process.exit(1)
})
