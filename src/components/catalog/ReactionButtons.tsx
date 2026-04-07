import type { ReactionType } from '@/types'

interface ReactionButtonsProps {
  likes: number
  dislikes: number
  myReaction: ReactionType | null | undefined
  onReact: (type: ReactionType) => void
  size?: 'sm' | 'md'
}

export default function ReactionButtons({ likes, dislikes, myReaction, onReact, size = 'md' }: ReactionButtonsProps) {
  const px = size === 'sm' ? '0.625rem' : '0.875rem'
  const py = size === 'sm' ? '0.375rem' : '0.5rem'
  const gap = size === 'sm' ? '0.375rem' : '0.5rem'
  const fs  = size === 'sm' ? '0.7rem' : '0.8rem'

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={e => { e.stopPropagation(); onReact('like') }}
        className="flex items-center transition-all duration-150 active:scale-95"
        style={{
          gap,
          padding: `${py} ${px}`,
          borderRadius: '9999px',
          border: '1px solid',
          borderColor: myReaction === 'like' ? 'oklch(0.55 0.14 145)' : 'oklch(0.84 0.010 82)',
          background: myReaction === 'like' ? 'oklch(0.55 0.14 145 / 0.10)' : 'oklch(0.955 0.007 82)',
          color: myReaction === 'like' ? 'oklch(0.45 0.14 145)' : 'oklch(0.46 0.010 260)',
          fontSize: fs,
          fontWeight: 500,
        }}
      >
        <ThumbIcon up />
        <span>{likes}</span>
      </button>

      <button
        onClick={e => { e.stopPropagation(); onReact('dislike') }}
        className="flex items-center transition-all duration-150 active:scale-95"
        style={{
          gap,
          padding: `${py} ${px}`,
          borderRadius: '9999px',
          border: '1px solid',
          borderColor: myReaction === 'dislike' ? 'oklch(0.56 0.18 27)' : 'oklch(0.84 0.010 82)',
          background: myReaction === 'dislike' ? 'oklch(0.56 0.18 27 / 0.10)' : 'oklch(0.955 0.007 82)',
          color: myReaction === 'dislike' ? 'oklch(0.46 0.18 27)' : 'oklch(0.46 0.010 260)',
          fontSize: fs,
          fontWeight: 500,
        }}
      >
        <ThumbIcon up={false} />
        <span>{dislikes}</span>
      </button>
    </div>
  )
}

function ThumbIcon({ up }: { up: boolean }) {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
      style={up ? undefined : { transform: 'scaleY(-1)' }}>
      <path d="M4 12V6.5L6.5 1.5L7.5 2C7.8 2.8 7.5 4.5 7 5.5H11C11.6 5.5 12 6 11.8 6.6L10.5 11C10.3 11.6 9.7 12 9.1 12H4Z"/>
      <line x1="2" y1="5.5" x2="2" y2="12"/>
      <line x1="1" y1="5.5" x2="3" y2="5.5"/>
    </svg>
  )
}
