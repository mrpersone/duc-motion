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
import { formatCount } from '../lib/format'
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
        <div className="h-64 animate-pulse rounded-2xl border border-white/8 bg-white/5" />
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

  const stats = [
    { label: 'Animations', value: formatCount(profile.animationsCount) },
    { label: 'Abonnés', value: formatCount(profile.followersCount) },
    { label: 'Abonnements', value: formatCount(profile.followingCount) },
    {
      label: 'Membre depuis',
      value: new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' }).format(
        new Date(profile.createdAt),
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:py-14">
      <header className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/60">
        <div className="relative h-36 overflow-hidden border-b border-white/8 sm:h-40">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(115deg,#1b1712,#12100d_55%,#0b0a09)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ember-400/50 to-transparent"
          />
          <p className="absolute left-6 top-5 text-[10px] font-medium uppercase tracking-[0.2em] text-bone-100/35 sm:left-8">
            Profil créateur
          </p>
          <div aria-hidden="true" className="grain absolute inset-0 opacity-[0.06]" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-850 to-transparent"
          />
        </div>

        <div className="relative px-6 pb-7 sm:px-8">
          <div className="-mt-11 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="flex min-w-0 items-end gap-4">
              <Avatar
                name={profile.displayName}
                src={profile.avatarUrl}
                size="xl"
                className="ring-4 ring-ink-850"
              />
              <div className="min-w-0 pb-1">
                <h1 className="truncate font-serif text-3xl font-normal tracking-[-0.01em] text-bone-100 sm:text-4xl">
                  {profile.displayName}
                </h1>
                <p className="mt-0.5 text-sm text-mist-400">@{profile.username}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pb-1">
              {isOwner ? (
                <>
                  <Link to="/settings" className={buttonStyles('secondary', 'md')}>
                    Modifier le profil
                  </Link>
                  <Link to="/dashboard" className={buttonStyles('ghost', 'md')}>
                    Tableau de bord
                  </Link>
                </>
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
                <Link
                  to="/login"
                  state={{ from: `/u/${profile.username}` }}
                  className={buttonStyles('primary', 'md')}
                >
                  S'abonner
                </Link>
              )}
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-6 text-mist-300">
            {profile.bio || 'Ce créateur n’a pas encore écrit de bio.'}
          </p>

          {subscriptionError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {subscriptionError}
            </p>
          ) : null}

          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-ink-900/80 px-4 py-3.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums text-bone-100">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-normal tracking-[-0.01em] text-bone-100">
            Animations publiées
          </h2>
          <span className="text-xs tabular-nums text-mist-400">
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
