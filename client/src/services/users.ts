import { api } from '../lib/api'
import type { PublicProfile } from '../types'

export const profileService = {
  async get(username: string): Promise<PublicProfile> {
    const data = await api.get<{ profile: PublicProfile }>(`/users/${encodeURIComponent(username)}`)
    return data.profile
  },
}
