import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimationPlayer } from '../components/animation/AnimationPlayer'
import { ArrowRight, Download, Eye, Film, Heart, HeartFilled, Trash } from '../components/icons'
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
      <div className="mx-auto max-w-6xl px-5 py-10" aria-busy="true">
        <div className="aspect-video animate-pulse rounded-2xl border border-white/8 bg-white/5" />
        <div className="mt-6 h-9 w-2/3 animate-pulse rounded-lg bg-white/5" />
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
    <div className="mx-auto max-w-6xl px-5 py-9 lg:py-12">
      <Link
        to="/explore"
        className="group inline-flex items-center gap-2 text-xs font-semibold text-mist-400 transition-colors hover:text-bone-100"
      >
        <span className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/[0.03] transition-colors group-hover:border-white/25">
          <ArrowRight className="size-3.5 rotate-180" />
        </span>
        Retour à l'explorateur
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div>
          <AnimationPlayer animation={animation} />

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-ember-400/25 bg-ember-400/[0.08] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ember-300">
                {animation.category}
              </span>
              {duration ? (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] tabular-nums text-mist-300">
                  {duration}
                </span>
              ) : null}
              <span className="text-xs tabular-nums text-mist-400">
                {formatBytes(animation.sizeBytes)}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <h1 className="font-serif text-4xl font-normal leading-[1.02] tracking-[-0.015em] text-bone-100 sm:text-5xl">
                {animation.title}
              </h1>

              {isOwner ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className={buttonStyles('danger', 'sm')}
                >
                  <Trash className="size-4" />
                  {deleting ? 'Suppression…' : 'Supprimer'}
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 sm:grid-cols-4">
            <div className="bg-ink-900 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">Vues</p>
              <p className="mt-1 font-display text-base font-semibold tabular-nums text-bone-100">
                {formatCount(animation.views)}
              </p>
            </div>
            <div className="bg-ink-900 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">Likes</p>
              <p className="mt-1 font-display text-base font-semibold tabular-nums text-bone-100">
                {formatCount(animation.likesCount)}
              </p>
            </div>
            <div className="bg-ink-900 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                Téléchargements
              </p>
              <p className="mt-1 font-display text-base font-semibold tabular-nums text-bone-100">
                {formatCount(animation.downloadsCount)}
              </p>
            </div>
            <div className="bg-ink-900 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                Publiée
              </p>
              <p className="mt-1 text-sm font-medium text-mist-200">
                {formatDate(animation.createdAt)}
              </p>
            </div>
          </div>

          <p className="mt-6 whitespace-pre-line text-[0.95rem] leading-7 text-mist-300">
            {animation.description || 'Aucune description fournie.'}
          </p>

          {animation.tags.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-2">
              {animation.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-mist-300"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300"
            >
              {error}
            </p>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/60 p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(20rem_8rem_at_20%_0%,rgb(255_106_61/0.08),transparent)]"
            />

            <Link
              to={`/u/${animation.author.username}`}
              className="relative flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70"
            >
              <Avatar name={animation.author.displayName} src={animation.author.avatarUrl} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-serif text-lg leading-tight tracking-[-0.01em] text-bone-100">
                  {animation.author.displayName}
                </p>
                <p className="truncate text-xs text-mist-400">@{animation.author.username}</p>
              </div>
              <ArrowRight className="ml-auto size-4 shrink-0 text-mist-400" />
            </Link>

            <div className="relative mt-5 space-y-2.5">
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
              <p className="px-1 text-center text-[11px] leading-4 text-mist-400">
                {animation.downloadsEnabled
                  ? 'Le fichier original est téléchargé tel que publié.'
                  : 'Le créateur a choisi de ne pas rendre ce fichier téléchargeable.'}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-900/60 p-5">
            <h2 className="font-serif text-lg font-normal tracking-[-0.01em] text-bone-100">Détails du fichier</h2>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Format</dt>
                <dd className="text-right text-mist-200">{animation.mimeType}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Poids</dt>
                <dd className="tabular-nums text-mist-200">{formatBytes(animation.sizeBytes)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Durée</dt>
                <dd className="tabular-nums text-mist-200">{duration ?? 'Image animée'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mist-400">Téléchargement</dt>
                <dd className={animation.downloadsEnabled ? 'text-ember-300' : 'text-mist-300'}>
                  {animation.downloadsEnabled ? 'Autorisé' : 'Désactivé'}
                </dd>
              </div>
            </dl>
          </section>

          <Link
            to="/explore"
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-5 text-sm text-mist-300 transition-colors hover:border-white/16 hover:text-bone-100"
          >
            <span className="inline-flex items-center gap-2">
              <Eye className="size-4 text-ember-400" />
              Continuer à explorer
            </span>
            <ArrowRight className="size-4" />
          </Link>
        </aside>
      </div>
    </div>
  )
}
