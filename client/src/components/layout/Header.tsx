import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Close, Menu } from '../icons'
import { Logo } from '../Logo'
import { buttonStyles } from '../../lib/buttonStyles'

const navItems = [
  { to: '/explore', label: 'Explorer' },
  { to: '/upload', label: 'Publier' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link to="/" aria-label="Accueil Duc Motion" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-white/8 text-white' : 'text-mist-300 hover:bg-white/5 hover:text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <Link to="/login" className={buttonStyles('ghost', 'md')}>
            Se connecter
          </Link>
          <Link to="/register" className={buttonStyles('primary', 'md')}>
            Créer un compte
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="grid size-10 place-items-center rounded-xl border border-white/10 text-mist-300 transition hover:bg-white/5 hover:text-white sm:hidden"
        >
          {open ? <Close /> : <Menu />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-white/8 bg-ink-900/95 px-5 py-4 backdrop-blur-xl md:hidden">
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive ? 'bg-white/8 text-white' : 'text-mist-300 hover:bg-white/5 hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-white/8 pt-3 sm:hidden">
            <Link to="/login" onClick={() => setOpen(false)} className={buttonStyles('secondary', 'md')}>
              Se connecter
            </Link>
            <Link to="/register" onClick={() => setOpen(false)} className={buttonStyles('primary', 'md')}>
              Créer un compte
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
