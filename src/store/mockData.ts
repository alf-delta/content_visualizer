import type { Asset, Comment, Designer, Notification, Profile } from '@/types'

// ── Profiles ──────────────────────────────────────────────────────────────

export const MOCK_PROFILES: Profile[] = [
  { id: 'user-pavel',  email: 'pavel@horizons.com',  display_name: 'Pavel',  avatar_url: null, role: 'admin',    created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-sasha',  email: 'sasha@horizons.com',  display_name: 'Sasha',  avatar_url: null, role: 'designer', created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-eva',    email: 'eva@horizons.com',    display_name: 'Eva',    avatar_url: null, role: 'reviewer', created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-alika',  email: 'alika@horizons.com',  display_name: 'Alika',  avatar_url: null, role: 'reviewer', created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-diana',  email: 'diana@horizons.com',  display_name: 'Diana',  avatar_url: null, role: 'reviewer', created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-igor',   email: 'igor@horizons.com',   display_name: 'Igor',   avatar_url: null, role: 'reviewer', created_at: '2025-01-01T00:00:00Z' },
  { id: 'user-rustam', email: 'rustam@horizons.com', display_name: 'Rustam', avatar_url: null, role: 'reviewer', created_at: '2025-01-01T00:00:00Z' },
]

export const CURRENT_USER = MOCK_PROFILES[0] // Pavel as admin

// ── Designers ─────────────────────────────────────────────────────────────

export const MOCK_DESIGNERS: Designer[] = [
  { id: 'designer-sasha',  name: 'Sasha',  avatar_url: null, created_at: '2025-01-01T00:00:00Z' },
  { id: 'designer-igor',   name: 'Igor',   avatar_url: null, created_at: '2025-01-01T00:00:00Z' },
  { id: 'designer-eva',    name: 'Eva',    avatar_url: null, created_at: '2025-01-01T00:00:00Z' },
  { id: 'designer-alika',  name: 'Alika',  avatar_url: null, created_at: '2025-01-01T00:00:00Z' },
  { id: 'designer-diana',  name: 'Diana',  avatar_url: null, created_at: '2025-01-01T00:00:00Z' },
]

// ── Assets ────────────────────────────────────────────────────────────────

const hues = [200, 170, 280, 220, 40, 260, 190, 150, 300, 210, 60, 240, 320, 180, 100]

const rawAssets = [
  { title: 'Summer Campaign',    type: 'banner', designer: 'designer-sasha', likes: 18, dislikes: 2,  days: 1 },
  { title: 'Bali Package Post',  type: 'post',   designer: 'designer-sasha', likes: 7,  dislikes: 4,  days: 2 },
  { title: 'IG Story October',   type: 'story',  designer: 'designer-sasha', likes: 12, dislikes: 1,  days: 3 },
  { title: 'Maldives Vol.2',     type: 'banner', designer: 'designer-sasha', likes: 22, dislikes: 3,  days: 4 },
  { title: 'Flash Sale Post',    type: 'post',   designer: 'designer-eva',   likes: 4,  dislikes: 8,  days: 2 },
  { title: 'Stories Set Oct',    type: 'story',  designer: 'designer-eva',   likes: 9,  dislikes: 2,  days: 5 },
  { title: 'Dubai Banner',       type: 'banner', designer: 'designer-alika', likes: 15, dislikes: 0,  days: 1 },
  { title: 'Newsletter Hero',    type: 'post',   designer: 'designer-alika', likes: 11, dislikes: 5,  days: 3 },
  { title: 'Beach Promo Story',  type: 'story',  designer: 'designer-sasha', likes: 6,  dislikes: 3,  days: 6 },
  { title: 'Grid Visual',        type: 'banner', designer: 'designer-igor',  likes: 19, dislikes: 1,  days: 1 },
  { title: 'Brand Post Series',  type: 'post',   designer: 'designer-igor',  likes: 8,  dislikes: 6,  days: 4 },
  { title: 'Weekend Deal',       type: 'story',  designer: 'designer-sasha', likes: 14, dislikes: 2,  days: 2 },
  { title: 'Luxury Banner',      type: 'banner', designer: 'designer-diana', likes: 5,  dislikes: 1,  days: 7 },
  { title: 'Resort Post',        type: 'post',   designer: 'designer-sasha', likes: 17, dislikes: 0,  days: 3 },
  { title: 'Promo Story Sept',   type: 'story',  designer: 'designer-eva',   likes: 3,  dislikes: 9,  days: 8 },
] as const

function daysAgo(d: number) {
  const dt = new Date()
  dt.setDate(dt.getDate() - d)
  return dt.toISOString()
}

export const MOCK_ASSETS: Asset[] = rawAssets.map((a, i) => ({
  id: `asset-${i + 1}`,
  designer_id: a.designer,
  title: a.title,
  description: null,
  type: a.type as Asset['type'],
  gdrive_file_id: `mock-file-${i + 1}`,
  gdrive_thumbnail_url: null,
  gdrive_full_url: null,
  width: 1200,
  height: a.type === 'story' ? 2133 : a.type === 'post' ? 1200 : 628,
  archived: false,
  created_at: daysAgo(a.days),
  updated_at: daysAgo(a.days),
  designer: MOCK_DESIGNERS.find(d => d.id === a.designer),
  reaction_counts: { likes: a.likes, dislikes: a.dislikes },
  comment_count: Math.floor(Math.random() * 8),
  my_reaction: null,
  // store hue for mock thumbnails
  _hue: hues[i],
} as Asset & { _hue: number }))

// ── Comments ──────────────────────────────────────────────────────────────

export const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', asset_id: 'asset-1', user_id: 'user-eva',   body: 'Love the color palette here, very on-brand.',                  created_at: daysAgo(1), updated_at: daysAgo(1), profile: MOCK_PROFILES[2] },
  { id: 'c2', asset_id: 'asset-1', user_id: 'user-igor',  body: 'Font size could be bigger on mobile.',                          created_at: daysAgo(1), updated_at: daysAgo(1), profile: MOCK_PROFILES[5] },
  { id: 'c3', asset_id: 'asset-1', user_id: 'user-alika', body: 'Approved for social. Let\'s go with this one.',                 created_at: daysAgo(0), updated_at: daysAgo(0), profile: MOCK_PROFILES[3] },
  { id: 'c4', asset_id: 'asset-2', user_id: 'user-diana', body: 'The CTA button needs more contrast.',                           created_at: daysAgo(2), updated_at: daysAgo(2), profile: MOCK_PROFILES[4] },
  { id: 'c5', asset_id: 'asset-2', user_id: 'user-eva',   body: 'Agree with Diana. Also the headline font feels a bit light.',   created_at: daysAgo(1), updated_at: daysAgo(1), profile: MOCK_PROFILES[2] },
  { id: 'c6', asset_id: 'asset-4', user_id: 'user-rustam',body: 'Strong work. This is ready for approval.',                      created_at: daysAgo(3), updated_at: daysAgo(3), profile: MOCK_PROFILES[6] },
]

// ── Notifications ─────────────────────────────────────────────────────────

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', user_id: 'user-pavel', type: 'new_comment', asset_id: 'asset-1', read: false, created_at: daysAgo(0), asset: { id: 'asset-1', title: 'Summer Campaign', gdrive_thumbnail_url: null } },
  { id: 'n2', user_id: 'user-pavel', type: 'new_asset',   asset_id: 'asset-14',read: false, created_at: daysAgo(0), asset: { id: 'asset-14', title: 'Resort Post', gdrive_thumbnail_url: null } },
  { id: 'n3', user_id: 'user-pavel', type: 'new_comment', asset_id: 'asset-4', read: true,  created_at: daysAgo(1), asset: { id: 'asset-4', title: 'Maldives Vol.2', gdrive_thumbnail_url: null } },
]

// ── Thumbnail helper ──────────────────────────────────────────────────────

export function getThumbnailGradient(asset: Asset & { _hue?: number }) {
  const hue = asset._hue ?? 200
  return `linear-gradient(135deg, oklch(0.82 0.07 ${hue}) 0%, oklch(0.70 0.12 ${hue + 35}) 100%)`
}
