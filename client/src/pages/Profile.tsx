import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'
import { Film } from '../components/icons'
import { Avatar } from '../components/ui/Avatar'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../context/auth-context'
import { usePageTitle } from '../lib/usePageTitle'
import { errorMessage } from '../lib/errors'
import { formatCount, formatDate } from '../lib/format'
import { useAnimations } from '../hooks/useAnimations'
import { profileService } from '../services/users'
import { ApiError } from '../lib/api'
import type { PublicProfile } from '../types'

export default function Profile() {
  const { username = '' } = useParams<{ username: string }>()
  const { user } = useAuth()
  usePageTitle(`@${username}`)

  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [subscriptionPending, setSubscriptionPending] = useState(false)
  const [subscriptionError, setSubscriptionError] = useState<string | null>(null)

  const { animations, loading: animationsLoading } = useAnimations({ author: username, limit: 24 })

  useEffect(() => {
    if (!username) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setNotFound(false)

    profileService
      .get(username)
      .then((value) => {
        if (!controller.signal.aborted) setProfile(value)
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
  }, [username])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-12" aria-busy="true">
        <div className="h-40 animate-pulse rounded-3xl border border-white/8 bg-white/5" />
        <div className="mt-8">
          <AnimationGridSkeleton count={3} />
        </div>
      </div>
    )
  }

  if (notFound || !profile) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <EmptyState
          icon={<Film />}
          title="Créateur introuvable"
          description={error ?? `Le profil @${username} n'existe pas.`}
          action={
            <Link to="/explore" className={buttonStyles('secondary', 'md')}>
              Explorer les animations
            </Link>
          }
        />
      </div>
    )
  }

  const isOwner = user?.id === profile.id
  const currentProfile = profile

  async function toggleSubscription() {
    if (subscriptionPending) return

    const wasFollowing = currentProfile.isFollowing
    setSubscriptionPending(true)
    setSubscriptionError(null)

    try {
      const result = wasFollowing
        ? await profileService.unsubscribe(currentProfile.username)
        : await profileService.subscribe(currentProfile.username)

      setProfile((current) =>
        current
          ? { ...current, isFollowing: result.following, followersCount: result.followersCount }
          : current,
      )
    } catch (requestError) {
      setSubscriptionError(errorMessage(requestError))
    } finally {
      setSubscriptionPending(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-850/70 p-6 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(35rem_14rem_at_15%_-20%,rgb(139_92_246/0.28),transparent)]"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start gap-5">
          <Avatar name={profile.displayName} src={profile.avatarUrl} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{profile.displayName}</h1>
            <p className="mt-1 text-sm text-mist-400">@{profile.username}</p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-300">
              {profile.bio || 'Ce créateur n’a pas encore écrit de bio.'}
            </p>

            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-mist-400">Animations</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold text-white">
                  {formatCount(profile.animationsCount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-mist-400">Abonnés</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold text-white">
                  {formatCount(profile.followersCount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-mist-400">Abonnements</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold text-white">
                  {formatCount(profile.followingCount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-mist-400">Membre depuis</dt>
                <dd className="mt-0.5 text-sm text-mist-300">{formatDate(profile.createdAt)}</dd>
              </div>
            </dl>
          </div>

          {isOwner ? (
            <Link to="/settings" className={buttonStyles('secondary', 'md')}>
              Modifier le profil
            </Link>
          ) : user ? (
            <button
              type="button"
              onClick={toggleSubscription}
              disabled={subscriptionPending}
              aria-pressed={profile.isFollowing}
              className={buttonStyles(profile.isFollowing ? 'outline' : 'primary', 'md')}
            >
              {subscriptionPending ? 'Mise à jour…' : profile.isFollowing ? 'Abonné' : "S'abonner"}
            </button>
          ) : (
            <Link to="/login" state={{ from: `/u/${profile.username}` }} className={buttonStyles('primary', 'md')}>
              S'abonner
            </Link>
          )}
        </div>

        {subscriptionError ? (
          <p role="alert" className="relative mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {subscriptionError}
          </p>
        ) : null}
      </header>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">Animations publiées</h2>
          <span className="text-xs text-mist-400">
            {profile.animationsCount} création{profile.animationsCount > 1 ? 's' : ''}
          </span>
        </div>

        <div className="mt-5">
          {animationsLoading ? (
            <AnimationGridSkeleton count={3} />
          ) : animations.length > 0 ? (
            <AnimationGrid animations={animations} />
          ) : (
            <EmptyState
              icon={<Film />}
              title="Aucune animation publiée"
              description={
                isOwner
                  ? 'Vous n’avez pas encore publié d’animation. Lancez-vous, la communauté vous attend !'
                  : "Ce créateur n'a pas encore partagé d'animation. Revenez bientôt !"
              }
              action={
                isOwner ? (
                  <Link to="/upload" className={buttonStyles('primary', 'md')}>
                    Publier ma première animation
                  </Link>
                ) : undefined
              }
            />
          )}
        </div>
      </section>
    </div>
  )
}
