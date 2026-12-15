import { Link } from 'react-router-dom'
import { buttonStyles } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('Page introuvable')

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-5 py-24">
      <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-mist-400">
        <span className="size-1.5 rounded-full bg-ember-400" aria-hidden="true" />
        Erreur 404
      </p>
      <p className="mt-6 font-serif text-[7rem] leading-[0.8] tracking-[-0.02em] text-ember-400 sm:text-[9rem]">
        404
      </p>
      <h1 className="mt-8 font-serif text-4xl font-normal leading-[1.02] tracking-[-0.015em] text-bone-100 sm:text-5xl">
        Cette page a pris la tangente.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-mist-400">
        L'adresse demandée n'existe pas ou a été déplacée. Revenez à l'accueil pour continuer
        d'explorer.
      </p>
      <Link to="/" className={buttonStyles('primary', 'lg', 'mt-8')}>
        Retour à l'accueil
      </Link>
    </div>
  )
}
