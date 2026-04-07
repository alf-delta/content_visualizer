import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'

export interface AppUser {
  googleId:     string
  email:        string
  displayName:  string
  avatarUrl:    string | null
  accessToken:  string
  refreshToken: string | undefined
}

declare global {
  namespace Express {
    interface User extends AppUser {}
  }
}

export function setupPassport() {
  passport.use(new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL:  process.env.GOOGLE_CALLBACK_URL!,
    },
    (_accessToken, _refreshToken, profile, done) => {
      const user: AppUser = {
        googleId:    profile.id,
        email:       profile.emails?.[0]?.value ?? '',
        displayName: profile.displayName,
        avatarUrl:   profile.photos?.[0]?.value ?? null,
        accessToken:  _accessToken,
        refreshToken: _refreshToken,
      }
      done(null, user)
    }
  ))

  // Store full user in session (small team, no DB lookup needed)
  passport.serializeUser((user, done) => done(null, user))
  passport.deserializeUser((user: AppUser, done) => done(null, user))
}
