import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ember-400 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950"
      >
        Aller au contenu
      </a>
      <ScrollToTop />
      <div
        aria-hidden="true"
        className="grain pointer-events-none fixed inset-0 z-40 opacity-[0.025]"
      />
      <Header />
      <main id="contenu" className="flex-1">
        <div key={pathname} className="animate-page">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
