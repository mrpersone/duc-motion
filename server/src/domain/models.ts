export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  role: string;
  createdAt: string;
}

export interface SessionRecord {
  userId: string;
  expiresAt: Date;
}

export interface AuthenticatedUser {
  user: PublicUser;
  sessionToken: string;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export interface PublicProfile extends PublicUser {
  animationsCount: number;
  followersCount: number;
  followingCount: number;
}

export interface PublicProfileView extends PublicProfile {
  isFollowing: boolean;
}

export interface Animation {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  filePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number | null;
  thumbnailUrl: string | null;
  views: number;
  downloadsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
}

export interface AnimationWithStats extends Animation {
  author: PublicUser;
  likesCount: number;
  downloadsCount: number;
  likedByMe: boolean;
}

export interface PublicAnimation extends Omit<Animation, 'createdAt' | 'updatedAt' | 'filePath' | 'authorId'> {
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
  author: PublicUser;
  likesCount: number;
  downloadsCount: number;
  likedByMe: boolean;
}

export function toPublicAnimation(animation: AnimationWithStats, fileUrl: string): PublicAnimation {
  return {
    id: animation.id,
    title: animation.title,
    description: animation.description,
    category: animation.category,
    tags: animation.tags,
    fileName: animation.fileName,
    mimeType: animation.mimeType,
    sizeBytes: animation.sizeBytes,
    durationSec: animation.durationSec,
    thumbnailUrl: animation.thumbnailUrl,
    views: animation.views,
    downloadsEnabled: animation.downloadsEnabled,
    createdAt: animation.createdAt.toISOString(),
    updatedAt: animation.updatedAt.toISOString(),
    author: animation.author,
    likesCount: animation.likesCount,
    downloadsCount: animation.downloadsCount,
    likedByMe: animation.likedByMe,
    fileUrl,
  };
}

export interface DashboardAnimation {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  views: number;
  likesCount: number;
  downloadsCount: number;
  downloadsEnabled: boolean;
  createdAt: string;
}

export interface CreatorDashboard {
  totals: {
    animations: number;
    views: number;
    likes: number;
    downloads: number;
    followers: number;
  };
  animations: DashboardAnimation[];
}
