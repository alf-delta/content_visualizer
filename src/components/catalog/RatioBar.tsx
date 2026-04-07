interface RatioBarProps {
  likes: number
  dislikes: number
  showCounts?: boolean
}

export default function RatioBar({ likes, dislikes, showCounts = true }: RatioBarProps) {
  const total = likes + dislikes
  const ratio = total > 0 ? likes / total : 0

  const barColor = ratio > 0.7
    ? 'oklch(0.55 0.14 145)'
    : ratio > 0.5
    ? 'oklch(0.60 0.13 80)'
    : total === 0
    ? 'oklch(0.78 0.008 82)'
    : 'oklch(0.56 0.18 27)'

  return (
    <div className="flex flex-col gap-1">
      <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'oklch(0.87 0.009 82)' }}>
        {total > 0 && (
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${ratio * 100}%`, background: barColor }}
          />
        )}
      </div>
      {showCounts && (
        <div className="flex justify-between items-center">
          <span className="mono">↑ {likes}</span>
          <span className="mono" style={{ color: barColor }}>
            {total > 0 ? `${Math.round(ratio * 100)}%` : 'No votes'}
          </span>
          <span className="mono">↓ {dislikes}</span>
        </div>
      )}
    </div>
  )
}
