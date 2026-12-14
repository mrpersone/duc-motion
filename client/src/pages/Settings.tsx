import { Link } from 'react-router-dom'
import { Lock } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'

export default function Settings() {
  usePageTitle('Paramètres')

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-3xl font-bold text-white">Paramètres</h1>
      <p className="mt-2 text-sm text-mist-400">Gérez votre profil, votre mot de passe et vos préférences.</p>

      <EmptyState
        className="mt-8"
        icon={<Lock />}
        title="Connectez-vous pour accéder à vos paramètres"
        description="La gestion du profil sera disponible dès l'activation de l'authentification."
        action={
          <Link to="/login" className={buttonStyles('primary', 'md')}>
            Se connecter
          </Link>
        }
      />
    </div>
  )
}
