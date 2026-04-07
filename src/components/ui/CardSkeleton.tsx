export default function CardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden animate-pulse"
      style={{ borderRadius: '1rem', background: 'oklch(0.958 0.007 82)', border: '1px solid oklch(0.858 0.009 82)' }}
    >
      <div className="w-full aspect-[4/3]" style={{ background: 'oklch(0.895 0.009 82)' }} />
      <div className="px-3.5 py-3 flex flex-col gap-3">
        <div className="h-3 w-3/4 rounded-full" style={{ background: 'oklch(0.895 0.009 82)' }} />
        <div className="h-1 w-full rounded-full" style={{ background: 'oklch(0.895 0.009 82)' }} />
        <div className="h-7 w-1/2 rounded-full" style={{ background: 'oklch(0.895 0.009 82)' }} />
      </div>
    </div>
  )
}
