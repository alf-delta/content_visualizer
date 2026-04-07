export default function LoginPage() {
  return (
    <div
      className="min-h-screen flex"
      style={{ background: 'oklch(0.924 0.010 82)' }}
    >
      {/* Left panel — brand */}
      <div
        className="w-1/2 flex flex-col justify-between p-12"
        style={{ borderRight: '1px solid oklch(0.76 0.012 82)' }}
      >
        {/* Top */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color: 'oklch(0.10 0.005 260)' }}>
            Horizons
          </span>
          <span className="label-meta">/ DRB</span>
        </div>

        {/* Center — big headline */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="label-meta">Internal tooling</p>
            <h1
              className="text-5xl font-black uppercase leading-none tracking-tight"
              style={{ color: 'oklch(0.10 0.005 260)', letterSpacing: '-0.03em' }}
            >
              Design<br />Review<br />Board
            </h1>
          </div>
          <p className="text-sm" style={{ color: 'oklch(0.46 0.010 260)', maxWidth: '26ch', lineHeight: 1.6 }}>
            Visual review platform for Horizons Getaways creative team.
          </p>
        </div>

        {/* Bottom */}
        <div className="flex items-center gap-4">
          <span className="label-mono">© 2025</span>
          <span className="label-mono">·</span>
          <span className="label-mono">EST. Almaty</span>
        </div>
      </div>

      {/* Right panel — auth */}
      <div className="w-1/2 flex items-center justify-center p-12">
        <div className="w-full max-w-xs flex flex-col gap-8">

          {/* Crosshair top */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'oklch(0.76 0.012 82)' }} />
            <svg width="9" height="9" viewBox="0 0 9 9">
              <rect x="2" y="2" width="5" height="5" fill="none" stroke="oklch(0.62 0.008 82)" strokeWidth="1" transform="rotate(45 4.5 4.5)"/>
            </svg>
            <div className="h-px flex-1" style={{ background: 'oklch(0.76 0.012 82)' }} />
          </div>

          {/* Form area */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <span className="label-meta">Access control</span>
              <p className="text-xs" style={{ color: 'oklch(0.46 0.010 260)', lineHeight: 1.6 }}>
                Restricted to Horizons team members.<br />Authenticate with your work account.
              </p>
            </div>

            <button
              className="w-full flex items-center gap-3 text-xs font-semibold uppercase tracking-wider transition-all duration-100 active:scale-[0.99]"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '0.25rem',
                background: 'oklch(0.10 0.005 260)',
                color: 'oklch(0.952 0.008 82)',
                border: '1px solid oklch(0.10 0.005 260)',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.18 0.006 260)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'oklch(0.10 0.005 260)' }}
              onClick={() => {/* Google OAuth */}}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Crosshair bottom */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'oklch(0.76 0.012 82)' }} />
            <span className="label-mono">·</span>
            <div className="h-px flex-1" style={{ background: 'oklch(0.76 0.012 82)' }} />
          </div>

          <p className="label-meta text-center">
            Issues? Contact{' '}
            <span style={{ color: 'oklch(0.14 0.005 260)', textDecoration: 'underline' }}>Pavel</span>
          </p>
        </div>
      </div>
    </div>
  )
}
