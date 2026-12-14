export interface User {
  id: string
  username: string
  displayName: string
  bio: string
  avatarUrl: string | null
  role: string
  createdAt: string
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
