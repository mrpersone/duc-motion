import { Link, useParams } from 'react-router-dom'
import { Film } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'

export default function AnimationDetail() {
  const { id } = useParams<{ id: string }>()
  usePageTitle('Animation')

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <EmptyState
        icon={<Film />}
        title="Animation introuvable"
        description={`L'animation « ${id ?? 'inconnue'} » n'existe pas encore. Le lecteur sera connecté aux publications à l'étape suivante.`}
        action={
          <Link to="/explore" className={buttonStyles('secondary', 'md')}>
            Retour au catalogue
          </Link>
        }
      />
    </div>
  )
}
