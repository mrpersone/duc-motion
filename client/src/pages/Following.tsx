import { Link } from 'react-router-dom'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'
import { Film, Spark } from '../components/icons'
import { PageHeader } from '../components/PageHeader'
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
    <div className="mx-auto max-w-7xl px-5 py-12 lg:py-14">
      <PageHeader
        eyebrow="Mon fil"
        title="Abonnements"
        description="Les dernières animations des créateurs que vous suivez, du plus récent au plus ancien."
        action={
          <Link to="/explore" className={buttonStyles('secondary', 'md')}>
            Découvrir des créateurs
          </Link>
        }
      />

      <div className="mt-8">
        {loading ? (
          <AnimationGridSkeleton />
        ) : animations.length > 0 ? (
          <>
            <AnimationGrid animations={animations} />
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
