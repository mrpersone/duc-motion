import { Link } from 'react-router-dom'
import { buttonStyles } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('Page introuvable')

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-24 text-center">
      <p className="font-display text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-white">Cette page a pris la tangente</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-mist-400">
        L'adresse demandée n'existe pas ou a été déplacée. Revenez à l'accueil pour continuer
        d'explorer.
      </p>
      <Link to="/" className={buttonStyles('primary', 'lg', 'mt-8')}>
        Retour à l'accueil
      </Link>
    </div>
  )
}
