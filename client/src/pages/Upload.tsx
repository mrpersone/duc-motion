import { Link } from 'react-router-dom'
import { Lock, UploadCloud } from '../components/icons'
import { buttonStyles } from '../lib/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { usePageTitle } from '../lib/usePageTitle'

const rules = [
  'Formats acceptés : MP4, WebM, GIF et WebP animés.',
  'Taille maximale : 50 Mo, durée maximale : 60 secondes.',
  'Miniature générée automatiquement, personnalisable.',
  'Téléchargement activé par défaut, désactivable à tout moment.',
]

export default function Upload() {
  usePageTitle('Publier une animation')

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-acid-400">Publication</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">Publier une animation</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">
        Partagez votre création avec la communauté. Vérifiez les règles ci-dessous avant d'envoyer
        votre fichier.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <EmptyState
          icon={<Lock />}
          title="Connectez-vous pour publier"
          description="La publication est réservée aux membres. Créez votre compte gratuitement pour envoyer votre première animation."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register" className={buttonStyles('primary', 'md')}>
                Créer un compte
              </Link>
              <Link to="/login" className={buttonStyles('secondary', 'md')}>
                Se connecter
              </Link>
            </div>
          }
        />

        <aside className="rounded-2xl border border-white/10 bg-ink-850/70 p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-acid-400/10 text-acid-400 ring-1 ring-acid-400/20">
            <UploadCloud />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-white">Règles d'envoi</h2>
          <ul className="mt-4 space-y-3">
            {rules.map((rule) => (
              <li key={rule} className="flex gap-2.5 text-sm leading-6 text-mist-400">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-acid-400" aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
