import { Link, useParams } from 'react-router-dom'
import { Film } from '../components/icons'
import { Avatar } from '../components/ui/Avatar'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'

export default function Profile() {
  const { username } = useParams<{ username: string }>()
  const name = username ?? 'créateur'
  usePageTitle(`@${name}`)

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex flex-wrap items-center gap-5 rounded-3xl border border-white/10 bg-ink-850/60 p-6 sm:p-8">
        <Avatar name={name} size="xl" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold text-white">@{name}</h1>
          <p className="mt-1 text-sm text-mist-400">Profil créateur</p>
          <div className="mt-4 flex gap-6 text-sm">
            <span className="text-mist-300">
              <strong className="text-white">0</strong> animation
            </span>
            <span className="text-mist-300">
              <strong className="text-white">0</strong> abonné
            </span>
          </div>
        </div>
        <Link to="/login" className={buttonStyles('outline', 'md')}>
          S'abonner
        </Link>
      </div>

      <EmptyState
        className="mt-8"
        icon={<Film />}
        title="Aucune animation publiée"
        description="Ce créateur n'a pas encore partagé d'animation. Revenez bientôt !"
      />
    </div>
  )
}
