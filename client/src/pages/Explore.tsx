import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Close, Film, Search } from '../components/icons'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'
import { PageHeader } from '../components/PageHeader'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'
import { cn } from '../lib/cn'
import { useAnimations } from '../hooks/useAnimations'

const categories = ['Tout', 'Animation', '3D', 'Motion design', 'Court-métrage', 'Autre']

export default function Explore() {
  usePageTitle('Explorer')
  const [category, setCategory] = useState('Tout')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 350)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const { animations, total, loading, loadingMore, error, hasMore, loadMore } = useAnimations({
    category: category === 'Tout' ? undefined : category,
    q: search || undefined,
    limit: 12,
  })

  const hasFilters = category !== 'Tout' || search.length > 0

  function resetFilters() {
    setCategory('Tout')
    setSearchInput('')
    setSearch('')
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:py-14">
      <PageHeader
        eyebrow="Catalogue"
        title="Explorer les animations"
        description="Parcourez les créations de la communauté, filtrez par catégorie et découvrez de nouveaux univers animés."
      />

      <div className="sticky top-16 z-30 -mx-1.5 mt-7 rounded-2xl border border-white/8 bg-ink-950/85 p-2.5 backdrop-blur-xl">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mist-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Rechercher une animation, un créateur…"
              aria-label="Rechercher une animation"
              className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-10 text-sm text-bone-100 placeholder:text-mist-400/60 transition-[border-color,background-color,box-shadow] duration-200 hover:border-white/20 focus:border-ember-400/50 focus:bg-ink-900/70 focus:outline-none focus:ring-4 focus:ring-ember-400/10"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-mist-400 transition hover:bg-white/10 hover:text-bone-100"
              >
                <Close className="size-3.5" />
              </button>
            ) : null}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 lg:justify-end"
            role="group"
            aria-label="Filtrer par catégorie"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={cn(
                  'rounded-full px-3.5 py-2 text-xs font-semibold transition-[background-color,color,border-color] duration-200',
                  category === item
                    ? 'bg-ember-400 text-ink-950'
                    : 'border border-white/8 bg-white/[0.03] text-mist-300 hover:border-white/20 hover:text-bone-100',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="inline-flex items-center gap-2 text-xs text-mist-400" role="status" aria-live="polite">
          <span
            className={cn(
              'size-1.5 rounded-full',
              loading ? 'animate-pulse bg-mist-400' : 'bg-ember-400',
            )}
            aria-hidden="true"
          />
          {loading
            ? 'Chargement du catalogue…'
            : `${total} animation${total > 1 ? 's' : ''}${hasFilters ? ' correspondante' + (total > 1 ? 's' : '') : ''}`}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-mist-400 transition-colors hover:text-bone-100"
          >
            Réinitialiser
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-5">
          <AnimationGridSkeleton />
        </div>
      ) : animations.length > 0 ? (
        <>
          <div className="mt-5">
            <AnimationGrid animations={animations} />
          </div>
          {hasMore ? (
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className={buttonStyles('secondary', 'md')}
              >
                {loadingMore ? 'Chargement…' : 'Charger plus'}
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          className="mt-5"
          icon={<Film />}
          title={error ? 'Le catalogue est momentanément indisponible' : 'Aucun résultat'}
          description={
            error ??
            (hasFilters
              ? 'Aucune animation ne correspond à votre recherche. Essayez une autre catégorie ou un autre mot-clé.'
              : 'Aucune animation pour le moment. Publiez la première création et lancez la galerie.')
          }
          action={
            hasFilters ? (
              <button type="button" onClick={resetFilters} className={buttonStyles('secondary', 'md')}>
                Réinitialiser les filtres
              </button>
            ) : (
              <Link to="/upload" className={buttonStyles('primary', 'md')}>
                Publier une animation <ArrowRight />
              </Link>
            )
          }
        />
      )}
    </div>
  )
}
