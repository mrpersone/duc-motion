import type { ReactNode } from 'react'

const ArrowRight = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
    <path
      d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Play = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
    <path d="M8.5 5.6a1 1 0 0 1 1.52-.85l9 6.4a1 1 0 0 1 0 1.7l-9 6.4a1 1 0 0 1-1.52-.85V5.6Z" />
  </svg>
)

const Heart = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
    <path
      d="M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.65 12 20 12 20Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
)

const Download = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
    <path
      d="M12 4v10m0 0 4-4m-4 4-4-4M5 18h14"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Spark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
    <path
      d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
)

const Logo = () => (
  <span className="flex items-center gap-2.5">
    <span className="grid size-9 place-items-center rounded-xl bg-acid-400 text-ink-950 shadow-[0_0_28px_rgb(200_255_77/0.35)]">
      <Play />
    </span>
    <span className="font-display text-lg font-bold tracking-tight text-white">
      Duc<span className="text-acid-400">Motion</span>
    </span>
  </span>
)

type FeatureProps = {
  icon: ReactNode
  title: string
  children: ReactNode
}

function Feature({ icon, title, children }: FeatureProps) {
  return (
    <article className="group rounded-2xl border border-white/8 bg-ink-850/70 p-6 transition hover:-translate-y-1 hover:border-acid-400/40 hover:bg-ink-800">
      <span className="mb-5 grid size-11 place-items-center rounded-xl bg-white/5 text-acid-400 ring-1 ring-white/10 transition group-hover:bg-acid-400 group-hover:text-ink-950">
        {icon}
      </span>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-mist-400">{children}</p>
    </article>
  )
}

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

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-50 border-b border-white/8 bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5">
          <a href="/" aria-label="Accueil Duc Motion">
            <Logo />
          </a>

          <nav aria-label="Navigation principale" className="hidden items-center gap-6 text-sm font-medium lg:flex">
            <a href="#explorer" className="text-mist-300 transition hover:text-white">
              Explorer
            </a>
            <a href="#creators" className="text-mist-300 transition hover:text-white">
              Créateurs
            </a>
            <a href="#fonctionnalites" className="text-mist-300 transition hover:text-white">
              Fonctionnalités
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#connexion"
              className="hidden whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium text-mist-300 transition hover:bg-white/5 hover:text-white sm:block"
            >
              Se connecter
            </a>
            <a
              href="#inscription"
              className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-acid-400 px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-acid-500"
            >
              Créer un compte
              <ArrowRight />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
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
              Publiez vos courtes animations, faites-les découvrir au monde et rassemblez
              une communauté qui like, télécharge et s'abonne. Simple, rapide, vibrant.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#inscription"
                className="animate-ring flex items-center gap-2 rounded-xl bg-acid-400 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-acid-500"
              >
                Commencer à publier
                <ArrowRight />
              </a>
              <a
                href="#explorer"
                className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/10"
              >
                Explorer les animations
              </a>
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

        <section id="fonctionnalites" className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Tout ce qu'il faut pour faire décoller vos créations
              </h2>
              <p className="mt-2 text-sm text-mist-400">
                Pensé pour les animateurs, les motion designers et les curieux.
              </p>
            </div>
            <a href="#inscription" className="flex items-center gap-1.5 text-sm font-semibold text-acid-400 hover:text-acid-500">
              Rejoindre Duc Motion <ArrowRight />
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Feature icon={<Spark />} title="Publiez en quelques secondes">
              Glissez votre animation, ajoutez un titre et des tags. La miniature est générée
              automatiquement.
            </Feature>
            <Feature icon={<Heart />} title="Une communauté qui réagit">
              Likes, abonnements et compteurs en direct : mesurez l'engouement pour chaque
              création.
            </Feature>
            <Feature icon={<Download />} title="Téléchargez et réutilisez">
              Chaque animation peut être téléchargée dans sa qualité d'origine, prête à être
              partagée.
            </Feature>
          </div>
        </section>

        <section id="creators" className="mx-auto max-w-7xl px-5 py-12">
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
            <a
              href="#inscription"
              className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-acid-400 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-acid-500"
            >
              Créer mon compte <ArrowRight />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
          <Logo />
          <p className="text-xs text-mist-400">
            © {new Date().getFullYear()} Duc Motion — fait avec du mouvement.
          </p>
          <nav aria-label="Liens de pied de page" className="flex gap-5 text-xs text-mist-400">
            <a href="#" className="hover:text-white">À propos</a>
            <a href="#" className="hover:text-white">Conditions</a>
            <a href="#" className="hover:text-white">Confidentialité</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
