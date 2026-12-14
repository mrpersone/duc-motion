import { Link } from 'react-router-dom'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'
import { Film, Spark } from '../components/icons'
import { EmptyState } from '../components/ui/EmptyState'
import { buttonStyles } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'
import { useAnimations } from '../hooks/useAnimations'

export default function Following() {
  usePageTitle('Abonnements')
  const { animations, loading, loadingMore, error, hasMore, loadMore } = useAnimations(
    { limit: 12 },
    { following: true },
  )

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-acid-400">Mon fil</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">Abonnements</h1>
        <p className="mt-3 text-sm leading-6 text-mist-400">
          Les dernières animations des créateurs que vous suivez, du plus récent au plus ancien.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <AnimationGridSkeleton />
        ) : animations.length > 0 ? (
          <>
            <AnimationGrid animations={animations} />
            {hasMore ? (
              <div className="mt-8 flex justify-center">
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
            icon={error ? <Film /> : <Spark />}
            title={error ? 'Le fil est momentanément indisponible' : 'Votre fil est encore vide'}
            description={
              error ??
              "Abonnez-vous à des créateurs pour retrouver leurs nouvelles animations ici, sans rien manquer."
            }
            action={
              <Link to="/explore" className={buttonStyles('primary', 'md')}>
                Découvrir des créateurs
              </Link>
            }
          />
        )}
      </div>
    </div>
  )
}
