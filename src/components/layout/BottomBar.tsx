export default function BottomBar() {
  return (
    <footer
      className="h-8 flex items-center px-6 shrink-0"
      style={{ borderTop: '1px solid oklch(0.84 0.010 82)', background: 'oklch(0.934 0.009 82)' }}
    >
      <span className="meta flex-1">© Horizons Getaways</span>
      <span className="meta">CATALOG · INTERNAL</span>
      <div className="flex-1 flex justify-end">
        <span className="mono">v0.1.0</span>
      </div>
    </footer>
  )
}
