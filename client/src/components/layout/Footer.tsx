import { Link } from 'react-router-dom'
import { Logo } from '../Logo'

const links = [
  { to: '/explore', label: 'Explorer' },
  { to: '/upload', label: 'Publier' },
  { to: '/register', label: 'Créer un compte' },
]

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-white/8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 py-9 sm:flex-row">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Link to="/" aria-label="Accueil Duc Motion">
            <Logo />
          </Link>
          <p className="text-xs text-mist-400">Fait avec du mouvement.</p>
        </div>

        <nav aria-label="Liens de pied de page" className="flex flex-wrap justify-center gap-5 text-xs text-mist-400">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="transition hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-mist-400">© {year} Duc Motion</p>
      </div>
    </footer>
  )
}
