import { Link } from 'react-router-dom'
import { Logo } from '../Logo'

const groups = [
  {
    title: 'Découvrir',
    links: [
      { to: '/explore', label: 'Explorer' },
      { to: '/suivis', label: 'Abonnements' },
    ],
  },
  {
    title: 'Créer',
    links: [
      { to: '/upload', label: 'Publier une animation' },
      { to: '/dashboard', label: 'Tableau de bord' },
    ],
  },
  {
    title: 'Compte',
    links: [
      { to: '/login', label: 'Se connecter' },
      { to: '/register', label: 'Créer un compte' },
      { to: '/settings', label: 'Paramètres' },
    ],
  },
]

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/8">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
          <div>
            <Link to="/" aria-label="Accueil Duc Motion" className="inline-flex rounded-full">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-mist-400">
              Le mini YouTube de l'animation courte. Publiez vos boucles, rassemblez votre
              communauté et gardez le contrôle sur vos fichiers.
            </p>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-label={`Liens — ${group.title}`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-400">
                {group.title}
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-mist-300 transition-colors hover:text-bone-100"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/8 pt-6 sm:flex-row">
          <p className="text-xs text-mist-400">© {year} Duc Motion</p>
          <p className="inline-flex items-center gap-2 text-xs text-mist-400">
            <span className="size-1.5 rounded-full bg-ember-400" />
            Fait avec du mouvement.
          </p>
        </div>
      </div>
    </footer>
  )
}
