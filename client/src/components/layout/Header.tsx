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
    <header className="sticky top-0 z-50 border-b border-white/8 bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link
          to="/"
          aria-label="Accueil Duc Motion"
          className="shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70"
        >
          <Logo />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 text-[13px] transition-colors duration-200',
                  isActive ? 'text-bone-100' : 'text-mist-400 hover:text-bone-100',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'size-1 rounded-full bg-ember-400 transition-opacity duration-200',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                    aria-hidden="true"
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {loading ? (
            <span className="h-8 w-28 animate-pulse rounded-full bg-white/5" aria-hidden="true" />
          ) : user ? (
            <>
              <Link to="/upload" className={buttonStyles('primary', 'sm', 'px-4')}>
                Publier
              </Link>
              <Link
                to={`/u/${user.username}`}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm text-bone-100 transition-colors hover:bg-white/[0.05]"
              >
                <Avatar name={user.displayName} src={user.avatarUrl} size="sm" />
                <span className="hidden max-w-28 truncate text-[13px] lg:block">{user.displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Se déconnecter"
                title="Se déconnecter"
                className="grid size-8 place-items-center rounded-full text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-bone-100"
              >
                <LogOut className="size-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonStyles('ghost', 'sm', 'px-3.5')}>
                Se connecter
              </Link>
              <Link to="/register" className={buttonStyles('primary', 'sm')}>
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
          className="grid size-9 place-items-center rounded-full border border-white/12 text-mist-300 transition-colors hover:border-white/25 hover:text-bone-100 md:hidden"
        >
          {open ? <Close className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-white/8 bg-ink-950/98 px-5 pb-6 pt-3 backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col">
            {mobileNavItems.map((item, index) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${index * 35}ms` }}
                className={({ isActive }) =>
                  cn(
                    'animate-rise border-b border-white/6 py-3 text-sm transition-colors',
                    isActive ? 'text-bone-100' : 'text-mist-300 hover:text-bone-100',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-5">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={user.displayName} src={user.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-bone-100">{user.displayName}</p>
                    <p className="truncate text-xs text-mist-400">@{user.username}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/u/${user.username}`}
                    onClick={() => setOpen(false)}
                    className={buttonStyles('secondary', 'sm')}
                  >
                    Mon profil
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setOpen(false)}
                    className={buttonStyles('secondary', 'sm')}
                  >
                    Paramètres
                  </Link>
                  <button type="button" onClick={handleLogout} className={buttonStyles('ghost', 'sm')}>
                    Se déconnecter
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className={buttonStyles('secondary', 'sm')}
                >
                  Se connecter
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className={buttonStyles('primary', 'sm')}
                >
                  Créer un compte
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
