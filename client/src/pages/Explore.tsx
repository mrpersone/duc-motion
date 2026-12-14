import { useState } from 'react'
import { ArrowRight, Film, Search } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'
import { cn } from '../lib/cn'

const categories = ['Tout', 'Animation', '3D', 'Motion design', 'Court-métrage', 'Autre']

export default function Explore() {
  usePageTitle('Explorer')
  const [category, setCategory] = useState('Tout')

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-acid-400">Catalogue</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">Explorer les animations</h1>
        <p className="mt-3 text-sm leading-6 text-mist-400">
          Parcourez les créations de la communauté, filtrez par catégorie et découvrez de nouveaux
          univers animés.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <div className="relative mr-1 flex-1 basis-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist-400" />
          <input
            type="search"
            disabled
            placeholder="Rechercher une animation, un créateur…"
            aria-label="Rechercher une animation"
            className="w-full rounded-xl border border-white/10 bg-ink-900/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-mist-400/60 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              category === item
                ? 'border-acid-400 bg-acid-400 text-ink-950'
                : 'border-white/10 bg-white/5 text-mist-300 hover:border-white/25 hover:text-white',
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-3 text-xs text-mist-400">
        La recherche et les filtres seront connectés au catalogue dès la mise en ligne des premières
        animations.
      </p>

      <EmptyState
        className="mt-8"
        icon={<Film />}
        title="Le catalogue se prépare"
        description={`Aucune animation dans la catégorie « ${category} » pour le moment. Publiez la première création et lancez la galerie.`}
        action={
          <a href="/upload" className={buttonStyles('primary', 'md')}>
            Publier une animation <ArrowRight />
          </a>
        }
      />
    </div>
  )
}
