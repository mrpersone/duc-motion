export interface User {
  id: string
  username: string
  displayName: string
  bio: string
  avatarUrl: string | null
  role: string
  createdAt: string
}

export interface PublicProfile extends User {
  animationsCount: number
  followersCount: number
  followingCount: number
  isFollowing: boolean
}

export interface AnimationAuthor {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
}

export interface Animation {
  id: string
  title: string
  description: string
  category: string
  tags: string[]
  fileName: string
  mimeType: string
  sizeBytes: number
  durationSec: number | null
  thumbnailUrl: string | null
  views: number
  downloadsEnabled: boolean
  createdAt: string
  updatedAt: string
  fileUrl: string
  author: AnimationAuthor
  likesCount: number
  downloadsCount: number
  likedByMe: boolean
}

export interface AnimationPage {
  items: Animation[]
  total: number
  limit: number
  offset: number
}

export interface AnimationQuery {
  category?: string
  q?: string
  author?: string
  limit?: number
  offset?: number
}

export interface LikeResult {
  liked: boolean
  likesCount: number
}

export interface SubscriptionResult {
  following: boolean
  followersCount: number
}

export interface DashboardAnimation {
  id: string
  title: string
  thumbnailUrl: string | null
  views: number
  likesCount: number
  downloadsCount: number
  downloadsEnabled: boolean
  createdAt: string
}

export interface CreatorDashboard {
  totals: {
    animations: number
    views: number
    likes: number
    downloads: number
    followers: number
  }
  animations: DashboardAnimation[]
}

export interface CreateAnimationInput {
  title: string
  description: string
  category: string
  tags: string
  durationSec: number | null
  downloadsEnabled: boolean
  file: File
  thumbnail?: File | null
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  username: string
  email: string
  password: string
}

export interface UpdateProfileInput {
  displayName: string
  bio: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}
