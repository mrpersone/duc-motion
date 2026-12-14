import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { buttonStyles } from '../../lib/buttonStyles'
import { cn } from '../../lib/cn'
import { Close, LogOut, Menu } from '../icons'
import { Logo } from '../Logo'
import { Avatar } from '../ui/Avatar'

const publicNav = [
  { to: '/explore', label: 'Explorer' },
  { to: '/upload', label: 'Publier' },
]

const memberNav = [
  { to: '/explore', label: 'Explorer' },
  { to: '/suivis', label: 'Abonnements' },
  { to: '/dashboard', label: 'Tableau de bord' },
]

export function Header() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const navItems = user ? memberNav : publicNav
  const mobileNavItems = user ? [...memberNav, { to: '/upload', label: 'Publier' }] : publicNav

  async function handleLogout() {
    await logout()
    setOpen(false)
    navigate('/')
  }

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
          {loading ? (
            <span className="h-9 w-28 animate-pulse rounded-xl bg-white/5" aria-hidden="true" />
          ) : user ? (
            <>
              <Link to="/upload" className={buttonStyles('primary', 'md')}>
                Publier
              </Link>
              <Link
                to={`/u/${user.username}`}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-white transition hover:bg-white/5"
              >
                <Avatar name={user.displayName} src={user.avatarUrl} size="sm" />
                <span className="hidden max-w-28 truncate lg:block">{user.displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Se déconnecter"
                className={buttonStyles('ghost', 'md', 'px-2.5')}
              >
                <LogOut />
                <span className="hidden lg:inline">Déconnexion</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonStyles('ghost', 'md')}>
                Se connecter
              </Link>
              <Link to="/register" className={buttonStyles('primary', 'md')}>
                Créer un compte
              </Link>
            </>
          )}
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
            {mobileNavItems.map((item) => (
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

          <div className="mt-3 flex flex-col gap-2 border-t border-white/8 pt-3">
            {user ? (
              <>
                <div className="flex items-center gap-2.5 px-1 pb-1">
                  <Avatar name={user.displayName} src={user.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{user.displayName}</p>
                    <p className="truncate text-xs text-mist-400">@{user.username}</p>
                  </div>
                </div>
                <Link
                  to={`/u/${user.username}`}
                  onClick={() => setOpen(false)}
                  className={buttonStyles('secondary', 'md')}
                >
                  Mon profil
                </Link>
                <Link to="/settings" onClick={() => setOpen(false)} className={buttonStyles('secondary', 'md')}>
                  Paramètres
                </Link>
                <button type="button" onClick={handleLogout} className={buttonStyles('ghost', 'md')}>
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className={buttonStyles('secondary', 'md')}>
                  Se connecter
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className={buttonStyles('primary', 'md')}>
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
