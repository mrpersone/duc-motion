import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../lib/errors'
import { animationService } from '../services/animations'
import type { Animation, AnimationQuery } from '../types'

export function useAnimations(query: AnimationQuery) {
  const { category, q, author, limit = 12 } = query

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

    animationService
      .list({ category, q, author, limit, offset: 0 }, controller.signal)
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
  }, [category, q, author, limit, reloadToken])

  const loadMore = useCallback(async () => {
    if (loadingMore || animations.length >= total) return

    setLoadingMore(true)
    try {
      const page = await animationService.list({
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
  }, [animations.length, author, category, limit, loadingMore, q, total])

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
