import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Download, Eye, Film, Heart, User } from '../components/icons'
import { PageHeader } from '../components/PageHeader'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { useAuth } from '../context/auth-context'
import { usePageTitle } from '../lib/usePageTitle'
import { errorMessage } from '../lib/errors'
import { formatCount, formatRelativeDate } from '../lib/format'
import { profileService } from '../services/users'
import type { CreatorDashboard } from '../types'

function StatCard({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string
  value: number
  icon: ReactNode
  accent?: boolean
}) {
  return (
    <div className="bg-ink-950 px-5 py-5 last:col-span-2 sm:last:col-span-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-mist-400">
          {label}
        </span>
        <span className="text-mist-400">{icon}</span>
      </div>
      <p
        className={`mt-3 font-display text-2xl font-semibold tabular-nums tracking-tight ${
          accent ? 'text-ember-400' : 'text-bone-100'
        }`}
      >
        {formatCount(value)}
      </p>
    </div>
  )
}

function Thumb({ src, title }: { src: string | null; title: string }) {
  return (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/8 bg-gradient-to-br from-[#ff8a5c]/25 to-ink-800">
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <Film className="size-5 text-bone-100/70" aria-label={title} />
      )}
    </span>
  )
}

export default function Dashboard() {
  usePageTitle('Tableau de bord')
  const { user } = useAuth()

  const [dashboard, setDashboard] = useState<CreatorDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    profileService
      .dashboard()
      .then((value) => {
        if (active) setDashboard(value)
      })
      .catch((requestError: unknown) => {
        if (active) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const totals = dashboard?.totals

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:py-14">
      <PageHeader
        eyebrow="Créateur"
        title="Tableau de bord"
        description={
          user
            ? `Bonjour ${user.displayName}. Suivez la portée de vos animations et repérez celles qui trouvent leur public.`
            : 'Suivez la portée de vos animations et repérez celles qui trouvent leur public.'
        }
        action={
          <Link to="/upload" className={buttonStyles('primary', 'md')}>
            Publier une animation
          </Link>
        }
      />

      {error ? (
        <p
          role="alert"
          className="mt-8 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
        >
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-5" aria-busy="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse bg-ink-900" />
          ))}
        </div>
      ) : totals ? (
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-5">
          <StatCard
            label="Animations"
            value={totals.animations}
            icon={<Film className="size-4" />}
          />
          <StatCard
            label="Vues"
            value={totals.views}
            icon={<Eye className="size-4" />}
            accent
          />
          <StatCard label="Likes" value={totals.likes} icon={<Heart className="size-4" />} />
          <StatCard
            label="Téléchargements"
            value={totals.downloads}
            icon={<Download className="size-4" />}
          />
          <StatCard label="Abonnés" value={totals.followers} icon={<User className="size-4" />} />
        </div>
      ) : null}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-normal tracking-[-0.01em] text-bone-100">
            Mes animations
          </h2>
          {totals ? (
            <span className="text-xs tabular-nums text-mist-400">
              {totals.animations} création{totals.animations > 1 ? 's' : ''}
            </span>
          ) : null}
        </div>

        {!loading && dashboard && dashboard.animations.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<Film />}
              title="Aucune animation pour le moment"
              description="Publiez votre première animation pour voir apparaître ici ses vues, ses likes et ses téléchargements."
              action={
                <Link to="/upload" className={buttonStyles('primary', 'md')}>
                  Publier ma première animation
                </Link>
              }
            />
          </div>
        ) : null}

        {dashboard && dashboard.animations.length > 0 ? (
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/8 bg-ink-900/50">
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-white/8 bg-white/[0.02] text-left text-[10px] uppercase tracking-[0.14em] text-mist-400">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Animation</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Vues</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Likes</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Téléch.</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Statut</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Publiée</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {dashboard.animations.map((animation) => (
                  <tr key={animation.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-3">
                      <Link
                        to={`/a/${animation.id}`}
                        className="flex items-center gap-3 font-medium text-bone-100 transition-colors hover:text-ember-300"
                      >
                        <Thumb src={animation.thumbnailUrl} title={animation.title} />
                        <span className="min-w-0 truncate">{animation.title}</span>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-mist-300">
                      {formatCount(animation.views)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-mist-300">
                      {formatCount(animation.likesCount)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-mist-300">
                      {formatCount(animation.downloadsCount)}
                    </td>
                    <td className="px-5 py-3">
                      {animation.downloadsEnabled ? (
                        <span className="rounded-full bg-ember-400/12 px-2.5 py-1 text-[11px] font-semibold text-ember-300 ring-1 ring-inset ring-ember-400/20">
                          Téléchargeable
                        </span>
                      ) : (
                        <span className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-mist-300 ring-1 ring-inset ring-white/10">
                          Sans téléchargement
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums text-mist-400">
                      {formatRelativeDate(animation.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-white/6 md:hidden">
              {dashboard.animations.map((animation) => (
                <li key={animation.id} className="p-4">
                  <Link to={`/a/${animation.id}`} className="flex items-center gap-3">
                    <Thumb src={animation.thumbnailUrl} title={animation.title} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-bone-100">{animation.title}</span>
                      <span className="mt-0.5 block text-xs text-mist-400">
                        {formatRelativeDate(animation.createdAt)} ·{' '}
                        {animation.downloadsEnabled ? 'Téléchargeable' : 'Sans téléchargement'}
                      </span>
                    </span>
                  </Link>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-white/[0.04] py-2">
                      <dt className="text-mist-400">Vues</dt>
                      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-bone-100">
                        {formatCount(animation.views)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] py-2">
                      <dt className="text-mist-400">Likes</dt>
                      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-bone-100">
                        {formatCount(animation.likesCount)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] py-2">
                      <dt className="text-mist-400">Téléch.</dt>
                      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-bone-100">
                        {formatCount(animation.downloadsCount)}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  )
}
