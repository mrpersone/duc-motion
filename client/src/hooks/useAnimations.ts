import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../lib/errors'
import { animationService } from '../services/animations'
import type { Animation, AnimationQuery } from '../types'

export function useAnimations(
  query: AnimationQuery,
  options: { following?: boolean } = {},
) {
  const { category, q, author, limit = 12 } = query
  const following = options.following ?? false

  const [animations, setAnimations] = useState<Animation[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const request = following
      ? animationService.listFollowing({ category, q, limit, offset: 0 }, controller.signal)
      : animationService.list({ category, q, author, limit, offset: 0 }, controller.signal)

    request
      .then((page) => {
        setAnimations(page.items)
        setTotal(page.total)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [category, q, author, limit, reloadToken, following])

  const loadMore = useCallback(async () => {
    if (loadingMore || animations.length >= total) return

    setLoadingMore(true)
    try {
      const page = following
        ? await animationService.listFollowing({
            category,
            q,
            limit,
            offset: animations.length,
          })
        : await animationService.list({
            category,
            q,
            author,
            limit,
            offset: animations.length,
          })
      setAnimations((current) => [...current, ...page.items])
      setTotal(page.total)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoadingMore(false)
    }
  }, [animations.length, author, category, following, limit, loadingMore, q, total])

  const reload = useCallback(() => setReloadToken((value) => value + 1), [])

  return {
    animations,
    total,
    loading,
    loadingMore,
    error,
    hasMore: animations.length < total,
    loadMore,
    reload,
  }
}
