import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { Film, ArrowRight } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'
import { useAuth } from '../context/auth-context'
import { useAnimations } from '../hooks/useAnimations'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'

const loops = [
  {
    index: '01',
    src: '/demo/loop-01.gif',
    title: 'Boucle vive',
    author: 'lina.vectors',
    tone: 'Un anneau qui respire, rendu image par image.',
  },
  {
    index: '02',
    src: '/demo/loop-02.gif',
    title: 'Orbite',
    author: 'noah.render',
    tone: 'Une trajectoire continue, sans point mort.',
  },
  {
    index: '03',
    src: '/demo/loop-03.gif',
    title: 'Champ magnétique',
    author: 'sana.frames',
    tone: 'Des formes attirées, puis relâchées.',
  },
]

const features = [
  {
    index: '01',
    title: 'Publiez en quelques secondes',
    body: 'Glissez votre animation, ajoutez un titre et des tags. Le fichier est validé puis mis en ligne immédiatement.',
  },
  {
    index: '02',
    title: 'Une communauté qui réagit',
    body: 'Likes, abonnements et compteurs en direct : mesurez l’engouement pour chaque création.',
  },
  {
    index: '03',
    title: 'Téléchargez si autorisé',
    body: 'Chaque créateur choisit si son animation est téléchargeable. Vous gardez le contrôle, sans exception.',
  },
]

export default function Home() {
  usePageTitle()
  const { user } = useAuth()
  const { animations, loading, error } = useAnimations({ limit: 6 })

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-12 sm:pt-16 lg:pt-20">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-mist-400">
          <span className="size-1.5 rounded-full bg-ember-400" aria-hidden="true" />
          Le mini YouTube de l'animation
        </p>

        <h1 className="mt-7 max-w-5xl font-serif text-[3.15rem] font-normal leading-[0.94] tracking-[-0.02em] text-bone-100 sm:text-7xl lg:text-[5.9rem]">
          Donnez du <em className="text-ember-400">mouvement</em> à vos idées.
        </h1>

        <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="max-w-xl text-base leading-7 text-mist-300">
              Publiez vos courtes animations, faites-les découvrir au monde et rassemblez une
              communauté qui like, télécharge et s'abonne.
            </p>
            <p className="mt-4 text-xs tracking-wide text-mist-400">
              MP4 · WebM · GIF · WebP&nbsp;&nbsp;—&nbsp;&nbsp;50 Mo · 60 s
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to={user ? '/upload' : '/register'} className={buttonStyles('primary', 'lg', 'group')}>
              {user ? 'Publier une animation' : 'Commencer à publier'}
              <ArrowRight className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-0.5" />
            </Link>
            <Link to="/explore" className={buttonStyles('secondary', 'lg')}>
              Explorer
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-12 lg:pt-16" aria-label="Animations en boucle">
        <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
          {loops.map((loop) => (
            <figure key={loop.index} className="group w-[80%] shrink-0 snap-start sm:w-auto">
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-ink-900">
                <img
                  src={loop.src}
                  alt={`Boucle animée : ${loop.title}`}
                  width={960}
                  height={540}
                  loading="eager"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
                <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
                <span className="absolute left-2 top-2 rounded-full bg-ink-950/70 px-2 py-0.5 font-mono text-[10px] text-bone-100/85 backdrop-blur-md">
                  {loop.index}
                </span>
              </div>
              <figcaption className="mt-3 border-t border-white/8 pt-3">
                <span className="block text-sm text-bone-100">{loop.title}</span>
                <p className="mt-0.5 text-xs text-mist-400">par {loop.author}</p>
                <p className="mt-2 text-xs leading-5 text-mist-400/80">{loop.tone}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:py-20">
        <SectionHeading
          eyebrow="Le fil"
          title="Dernières animations"
          description="Les créations fraîchement publiées par la communauté."
          action={
            <Link
              to="/explore"
              className="group inline-flex items-center gap-1.5 text-sm text-mist-300 transition-colors hover:text-bone-100"
            >
              Tout explorer
              <ArrowRight className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-0.5" />
            </Link>
          }
        />

        {loading ? (
          <AnimationGridSkeleton count={3} />
        ) : animations.length > 0 ? (
          <AnimationGrid animations={animations} />
        ) : (
          <EmptyState
            icon={<Film />}
            title={error ? 'Le fil est momentanément indisponible' : 'Aucune animation pour l’instant'}
            description={
              error ??
              'Soyez le premier à faire vibrer Duc Motion : publiez votre création et lancez la communauté.'
            }
            action={
              <Link to={user ? '/upload' : '/register'} className={buttonStyles('primary', 'md')}>
                Publier ma première animation
                <ArrowRight />
              </Link>
            }
          />
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 lg:pb-20">
        <SectionHeading
          eyebrow="Fonctionnalités"
          title="Tout ce qu'il faut pour faire décoller vos créations"
          description="Pensé pour les animateurs, les motion designers et les curieux."
        />
        <div className="border-t border-white/10">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group grid gap-x-8 gap-y-2 border-b border-white/10 py-7 transition-colors sm:grid-cols-[3.5rem_minmax(0,15rem)_minmax(0,1fr)] sm:items-baseline"
            >
              <span className="font-mono text-[11px] tabular-nums text-ember-400">
                {feature.index}
              </span>
              <h3 className="font-serif text-2xl font-normal leading-[1.1] tracking-[-0.01em] text-bone-100">
                {feature.title}
              </h3>
              <p className="max-w-xl text-sm leading-6 text-mist-400 transition-colors group-hover:text-mist-300">
                {feature.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-4">
        <div className="rounded-[1.75rem] bg-bone-100 px-6 py-12 text-ink-950 sm:px-12 sm:py-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-950/50">
            Prêt à animer la scène ?
          </p>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-2xl font-serif text-4xl font-normal leading-[0.98] tracking-[-0.015em] sm:text-6xl">
              Vos idées méritent d'être vues.
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-ink-950 px-6 py-3 text-sm font-medium text-bone-100 transition-colors hover:bg-ink-800"
              >
                Créer mon compte
                <ArrowRight className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center rounded-full border border-ink-950/25 px-6 py-3 text-sm font-medium text-ink-950 transition-colors hover:border-ink-950/50"
              >
                Voir le fil
              </Link>
            </div>
          </div>
          <p className="mt-10 max-w-md text-sm leading-6 text-ink-950/60">
            Compte gratuit, publication immédiate. Vous décidez si votre fichier peut être
            téléchargé.
          </p>
        </div>
      </section>
    </>
  )
}
