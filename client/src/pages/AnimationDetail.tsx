import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimationPlayer } from '../components/animation/AnimationPlayer'
import { Download, Eye, Film, Heart, HeartFilled, Trash } from '../components/icons'
import { Avatar } from '../components/ui/Avatar'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../context/auth-context'
import { usePageTitle } from '../lib/usePageTitle'
import { errorMessage } from '../lib/errors'
import { formatBytes, formatCount, formatDate, formatDuration } from '../lib/format'
import { animationService } from '../services/animations'
import { ApiError } from '../lib/api'
import type { Animation } from '../types'

export default function AnimationDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [animation, setAnimation] = useState<Animation | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [liking, setLiking] = useState(false)

  usePageTitle(animation?.title ?? 'Animation')

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setNotFound(false)

    animationService
      .get(id)
      .then((value) => {
        if (!controller.signal.aborted) setAnimation(value)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        if (requestError instanceof ApiError && requestError.status === 404) {
          setNotFound(true)
        } else {
          setError(errorMessage(requestError))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [id])

  async function handleDelete() {
    if (!animation) return
    if (!window.confirm(`Supprimer « ${animation.title} » ? Cette action est définitive.`)) return

    setDeleting(true)
    try {
      await animationService.remove(animation.id)
      navigate(`/u/${animation.author.username}`)
    } catch (requestError) {
      setError(errorMessage(requestError))
      setDeleting(false)
    }
  }

  async function handleLike() {
    if (!animation || liking) return

    const previousLiked = animation.likedByMe
    const previousCount = animation.likesCount
    const nextLiked = !previousLiked

    setLiking(true)
    setError(null)
    setAnimation({
      ...animation,
      likedByMe: nextLiked,
      likesCount: Math.max(0, previousCount + (nextLiked ? 1 : -1)),
    })

    try {
      const result = nextLiked
        ? await animationService.like(animation.id)
        : await animationService.unlike(animation.id)

      setAnimation((current) =>
        current ? { ...current, likedByMe: result.liked, likesCount: result.likesCount } : current,
      )
    } catch (requestError) {
      setAnimation((current) =>
        current ? { ...current, likedByMe: previousLiked, likesCount: previousCount } : current,
      )
      setError(errorMessage(requestError))
    } finally {
      setLiking(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-12" aria-busy="true">
        <div className="aspect-video animate-pulse rounded-2xl border border-white/8 bg-white/5" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-white/5" />
        <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-white/5" />
      </div>
    )
  }

  if (notFound || !animation) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState
          icon={<Film />}
          title="Animation introuvable"
          description={error ?? "Cette animation n'existe pas ou a été supprimée."}
          action={
            <Link to="/explore" className={buttonStyles('secondary', 'md')}>
              Retour au catalogue
            </Link>
          }
        />
      </div>
    )
  }

  const isOwner = user?.id === animation.author.id || user?.role === 'admin'
  const duration = formatDuration(animation.durationSec)

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <AnimationPlayer animation={animation} />

          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-mist-300">
                  {animation.category}
                </span>
                {duration ? (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-mist-300">
                    {duration}
                  </span>
                ) : null}
                <span className="text-xs text-mist-400">{formatBytes(animation.sizeBytes)}</span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {animation.title}
              </h1>
            </div>

            {isOwner ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className={buttonStyles('danger', 'md')}
              >
                <Trash />
                {deleting ? 'Suppression…' : 'Supprimer'}
              </button>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/8 py-4 text-sm text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="size-4" /> {formatCount(animation.views)} vue{animation.views > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="size-4" /> {formatCount(animation.likesCount)} like
              {animation.likesCount > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Download className="size-4" /> {formatCount(animation.downloadsCount)} téléchargement
              {animation.downloadsCount > 1 ? 's' : ''}
            </span>
            <span>Publié le {formatDate(animation.createdAt)}</span>
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-mist-300">
            {animation.description || 'Aucune description fournie.'}
          </p>

          {animation.tags.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-2">
              {animation.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-mist-300"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          ) : null}

          {error ? (
            <p role="alert" className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300">
              {error}
            </p>
          ) : null}
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-ink-850/70 p-5">
            <Link to={`/u/${animation.author.username}`} className="flex items-center gap-3">
              <Avatar name={animation.author.displayName} src={animation.author.avatarUrl} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white">{animation.author.displayName}</p>
                <p className="truncate text-xs text-mist-400">@{animation.author.username}</p>
              </div>
            </Link>

            <div className="mt-5 space-y-2.5">
              {user ? (
                <button
                  type="button"
                  onClick={handleLike}
                  disabled={liking}
                  aria-pressed={animation.likedByMe}
                  className={buttonStyles(
                    animation.likedByMe ? 'outline' : 'secondary',
                    'md',
                    'w-full',
                  )}
                >
                  {animation.likedByMe ? <HeartFilled /> : <Heart />}
                  {animation.likedByMe ? 'Aimé' : "J'aime"} · {formatCount(animation.likesCount)}
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: location.pathname }}
                  className={buttonStyles('secondary', 'md', 'w-full')}
                >
                  <Heart />
                  J'aime · {formatCount(animation.likesCount)}
                </Link>
              )}

              {animation.downloadsEnabled ? (
                <a
                  href={animationService.downloadUrl(animation.id)}
                  className={buttonStyles('primary', 'md', 'w-full')}
                >
                  <Download />
                  Télécharger
                </a>
              ) : (
                <span
                  className={buttonStyles('secondary', 'md', 'w-full cursor-not-allowed opacity-60')}
                  aria-disabled="true"
                  title="Le créateur a désactivé le téléchargement de cette animation."
                >
                  <Download />
                  Téléchargement désactivé
                </span>
              )}
              <p className="text-center text-[11px] leading-4 text-mist-400">
                {animation.downloadsEnabled
                  ? 'Le fichier original est téléchargé tel que publié.'
                  : 'Le créateur a choisi de ne pas rendre ce fichier téléchargeable.'}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-850/70 p-5">
            <h2 className="font-display text-sm font-semibold text-white">Détails du fichier</h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Format</dt>
                <dd className="text-right text-mist-200">{animation.mimeType}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Poids</dt>
                <dd className="text-mist-200">{formatBytes(animation.sizeBytes)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Durée</dt>
                <dd className="text-mist-200">{duration ?? 'Image animée'}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  )
}
