import { ApiError, api } from '../lib/api'
import type { Animation, AnimationPage, AnimationQuery, CreateAnimationInput, LikeResult } from '../types'

function queryString(query: AnimationQuery): string {
  const params = new URLSearchParams()

  if (query.category) params.set('category', query.category)
  if (query.q) params.set('q', query.q)
  if (query.author) params.set('author', query.author)
  if (query.limit !== undefined) params.set('limit', String(query.limit))
  if (query.offset !== undefined) params.set('offset', String(query.offset))

  const value = params.toString()
  return value ? `?${value}` : ''
}

export const animationService = {
  list(query: AnimationQuery = {}, signal?: AbortSignal): Promise<AnimationPage> {
    return api.get<AnimationPage>(`/animations${queryString(query)}`, { signal })
  },

  listFollowing(query: AnimationQuery = {}, signal?: AbortSignal): Promise<AnimationPage> {
    return api.get<AnimationPage>(`/animations/following${queryString(query)}`, { signal })
  },

  async get(id: string): Promise<Animation> {
    const data = await api.get<{ animation: Animation }>(`/animations/${id}`)
    return data.animation
  },

  like(id: string): Promise<LikeResult> {
    return api.post<LikeResult>(`/animations/${id}/like`)
  },

  unlike(id: string): Promise<LikeResult> {
    return api.delete<LikeResult>(`/animations/${id}/like`)
  },

  create(input: CreateAnimationInput, onProgress?: (ratio: number) => void): Promise<Animation> {
    return new Promise((resolve, reject) => {
      const form = new FormData()
      form.append('file', input.file)
      form.append('title', input.title)
      form.append('description', input.description)
      form.append('category', input.category)
      form.append('tags', input.tags)
      form.append('downloadsEnabled', String(input.downloadsEnabled))
      if (input.durationSec !== null) form.append('durationSec', String(input.durationSec))
      if (input.thumbnail) form.append('thumbnail', input.thumbnail)

      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/animations')
      xhr.withCredentials = true

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) onProgress?.(event.loaded / event.total)
      })

      xhr.addEventListener('load', () => {
        type UploadResponse = {
          animation?: Animation
          error?: { message?: string; code?: string; fields?: Record<string, string> }
        }

        let payload: UploadResponse | null = null

        try {
          payload = JSON.parse(xhr.responseText) as UploadResponse
        } catch {
          payload = null
        }

        if (xhr.status >= 200 && xhr.status < 300 && payload?.animation) {
          resolve(payload.animation)
          return
        }

        reject(
          new ApiError(
            payload?.error?.message ?? "L'envoi a échoué. Merci de réessayer.",
            xhr.status,
            payload?.error?.code,
            payload?.error?.fields,
          ),
        )
      })

      xhr.addEventListener('error', () => {
        reject(new ApiError("Impossible de joindre le serveur. Vérifiez votre connexion.", 0))
      })

      xhr.send(form)
    })
  },

  remove(id: string): Promise<void> {
    return api.delete<void>(`/animations/${id}`)
  },

  downloadUrl(id: string): string {
    return `/api/animations/${id}/download`
  },
}
