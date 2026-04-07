export type AssetType = 'banner' | 'post' | 'story' | 'other'
export type ReactionType = 'like' | 'dislike'
export type UserRole = 'admin' | 'designer' | 'reviewer'

export interface Profile {
  id: string
  email: string
  display_name: string
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Designer {
  id: string
  name: string
  avatar_url: string | null
  created_at: string
}

export interface Asset {
  id: string
  designer_id: string
  title: string
  description: string | null
  type: AssetType
  gdrive_file_id: string
  gdrive_thumbnail_url: string | null
  gdrive_full_url: string | null
  width: number | null
  height: number | null
  archived: boolean
  created_at: string
  updated_at: string
  // joined
  designer?: Designer
  reaction_counts?: ReactionCounts
  comment_count?: number
  my_reaction?: ReactionType | null
}

export interface ReactionCounts {
  likes: number
  dislikes: number
}

export interface Reaction {
  id: string
  asset_id: string
  user_id: string
  type: ReactionType
  created_at: string
}

export interface Comment {
  id: string
  asset_id: string
  user_id: string
  body: string
  created_at: string
  updated_at: string
  // joined
  profile?: Profile
}

export interface Notification {
  id: string
  user_id: string
  type: 'new_comment' | 'new_asset'
  asset_id: string
  read: boolean
  created_at: string
  // joined
  asset?: Pick<Asset, 'id' | 'title' | 'gdrive_thumbnail_url'>
}
