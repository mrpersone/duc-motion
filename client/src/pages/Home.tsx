import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { Play, Spark, Heart, Download, Film, ArrowRight } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'
import { useAuth } from '../context/auth-context'
import { useAnimations } from '../hooks/useAnimations'
import { AnimationGrid, AnimationGridSkeleton } from '../components/animation/AnimationGrid'

type PreviewProps = {
  title: string
  author: string
  duration: string
  className: string
  art: string
}

function Preview({ title, author, duration, className, art }: PreviewProps) {
  return (
    <figure
      className={`absolute w-44 overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-2xl shadow-black/50 ${className}`}
    >
      <div className={`relative h-32 ${art}`}>
        <span className="absolute right-2 top-2 rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] text-white/85">
          {duration}
        </span>
        <span className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm">
          <Play />
        </span>
      </div>
      <figcaption className="flex items-center gap-2.5 p-3">
        <span className="size-7 shrink-0 rounded-full bg-gradient-to-br from-grape-400 to-punch-400" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold text-white">{title}</span>
          <span className="block truncate text-[11px] text-mist-400">par {author}</span>
        </span>
      </figcaption>
    </figure>
  )
}

const features = [
  {
    icon: <Spark />,
    title: 'Publiez en quelques secondes',
    body: 'Glissez votre animation, ajoutez un titre et des tags. La miniature est générée automatiquement.',
  },
  {
    icon: <Heart />,
    title: 'Une communauté qui réagit',
    body: 'Likes, abonnements et compteurs en direct : mesurez l’engouement pour chaque création.',
  },
  {
    icon: <Download />,
    title: 'Téléchargez si autorisé',
    body: 'Chaque créateur choisit si son animation est téléchargeable. Vous gardez le contrôle.',
  },
]

export default function Home() {
  usePageTitle()
  const { user } = useAuth()
  const { animations, loading, error } = useAnimations({ limit: 6 })

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-acid-400/25 bg-acid-400/10 px-3 py-1 text-xs font-semibold text-acid-400">
            <span className="size-1.5 rounded-full bg-acid-400" />
            Nouveau · le mini YouTube de l'animation
          </p>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Donnez du <span className="text-gradient">mouvement</span> à vos idées.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-mist-400 sm:text-lg">
            Publiez vos courtes animations, faites-les découvrir au monde et rassemblez une
            communauté qui like, télécharge et s'abonne. Simple, rapide, vibrant.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/register" className={buttonStyles('primary', 'lg', 'animate-ring')}>
              Commencer à publier
              <ArrowRight />
            </Link>
            <Link to="/explore" className={buttonStyles('secondary', 'lg')}>
              Explorer les animations
            </Link>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/8 pt-6">
            <div>
              <dt className="text-xs uppercase tracking-widest text-mist-400">Formats</dt>
              <dd className="mt-1 font-display text-sm font-semibold text-white">MP4 · WebM · GIF · WebP</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-mist-400">Taille max</dt>
              <dd className="mt-1 font-display text-sm font-semibold text-white">50 Mo · 60 s</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-mist-400">Communauté</dt>
              <dd className="mt-1 font-display text-sm font-semibold text-white">Likes · Abonnements</dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto hidden h-[480px] w-full max-w-md sm:block" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-grape-500/20 blur-3xl" />
          <Preview
            title="Neon Loop"
            author="studio.duck"
            duration="0:12"
            className="left-0 top-0 animate-float"
            art="bg-[radial-gradient(circle_at_30%_20%,#f472b6,transparent_45%),radial-gradient(circle_at_75%_60%,#8b5cf6,transparent_50%),linear-gradient(140deg,#1b1230,#0c0a14)]"
          />
          <Preview
            title="Paper Birds"
            author="mia.frames"
            duration="0:28"
            className="right-0 top-48 animate-float [animation-delay:-2.5s]"
            art="bg-[radial-gradient(circle_at_70%_25%,#c8ff4d,transparent_40%),linear-gradient(150deg,#26300f,#0d1105_60%)]"
          />
          <Preview
            title="Tiny Worlds"
            author="kubo"
            duration="0:45"
            className="bottom-0 left-16 animate-float [animation-delay:-4.5s]"
            art="bg-[radial-gradient(circle_at_35%_70%,#38bdf8,transparent_45%),radial-gradient(circle_at_70%_20%,#a78bfa,transparent_50%),linear-gradient(160deg,#0e1b2a,#0c0a14)]"
          />
          <div className="absolute right-6 top-4 rounded-xl border border-white/10 bg-ink-800/90 px-3 py-2 text-center shadow-xl backdrop-blur">
            <p className="font-display text-lg font-bold text-acid-400">∞</p>
            <p className="text-[10px] uppercase tracking-wider text-mist-400">boucles</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <SectionHeading
          eyebrow="Le fil"
          title="Dernières animations"
          description="Les créations fraîchement publiées par la communauté."
          action={
            <Link to="/explore" className="flex items-center gap-1.5 text-sm font-semibold text-acid-400 hover:text-acid-500">
              Tout explorer <ArrowRight />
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

      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionHeading
          eyebrow="Fonctionnalités"
          title="Tout ce qu'il faut pour faire décoller vos créations"
          description="Pensé pour les animateurs, les motion designers et les curieux."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-2xl border border-white/8 bg-ink-850/70 p-6 transition hover:-translate-y-1 hover:border-acid-400/40 hover:bg-ink-800"
            >
              <span className="mb-5 grid size-11 place-items-center rounded-xl bg-white/5 text-acid-400 ring-1 ring-white/10 transition group-hover:bg-acid-400 group-hover:text-ink-950">
                {feature.icon}
              </span>
              <h3 className="font-display text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-mist-400">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-850 px-6 py-12 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_18rem_at_50%_-10%,rgb(139_92_246/0.35),transparent)]" />
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-acid-400">
            Prêt à animer la scène ?
          </p>
          <h2 className="relative mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Vos idées méritent d'être vues.
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-6 text-mist-400">
            Créez votre compte gratuitement et publiez votre première animation aujourd'hui.
          </p>
          <Link to="/register" className={buttonStyles('primary', 'lg', 'relative mt-7')}>
            Créer mon compte <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  )
}
