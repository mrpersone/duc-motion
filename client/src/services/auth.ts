import { api } from '../lib/api'
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
  User,
} from '../types'

export const authService = {
  async me(): Promise<User | null> {
    const data = await api.get<{ user: User | null }>('/auth/me')
    return data.user
  },

  async register(input: RegisterInput): Promise<User> {
    const data = await api.post<{ user: User }>('/auth/register', input)
    return data.user
  },

  async login(input: LoginInput): Promise<User> {
    const data = await api.post<{ user: User }>('/auth/login', input)
    return data.user
  },

  async logout(): Promise<void> {
    await api.post<void>('/auth/logout')
  },
}

export const userService = {
  async updateProfile(input: UpdateProfileInput): Promise<User> {
    const data = await api.patch<{ user: User }>('/users/me', input)
    return data.user
  },

  async changePassword(input: ChangePasswordInput): Promise<void> {
    await api.post<void>('/users/me/password', input)
  },
}
