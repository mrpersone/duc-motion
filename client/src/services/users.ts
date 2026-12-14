import { api } from '../lib/api'
import type { CreatorDashboard, PublicProfile, SubscriptionResult } from '../types'

export const profileService = {
  async get(username: string): Promise<PublicProfile> {
    const data = await api.get<{ profile: PublicProfile }>(`/users/${encodeURIComponent(username)}`)
    return data.profile
  },

  async dashboard(): Promise<CreatorDashboard> {
    const data = await api.get<{ dashboard: CreatorDashboard }>('/users/me/dashboard')
    return data.dashboard
  },

  subscribe(username: string): Promise<SubscriptionResult> {
    return api.post<SubscriptionResult>(`/users/${encodeURIComponent(username)}/subscribe`)
  },

  unsubscribe(username: string): Promise<SubscriptionResult> {
    return api.delete<SubscriptionResult>(`/users/${encodeURIComponent(username)}/subscribe`)
  },
}
