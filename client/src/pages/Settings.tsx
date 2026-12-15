import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { useAuth } from '../context/auth-context'
import { errorFields, errorMessage } from '../lib/errors'
import { usePageTitle } from '../lib/usePageTitle'
import { userService } from '../services/auth'
import type { User } from '../types'

export default function Settings() {
  usePageTitle('Paramètres')
  const { user } = useAuth()

  if (!user) return null

  return <SettingsContent user={user} />
}

function SettingsContent({ user }: { user: User }) {
  const { setUser } = useAuth()

  const [displayName, setDisplayName] = useState(user.displayName)
  const [bio, setBio] = useState(user.bio)
  const [profileSubmitting, setProfileSubmitting] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileFields, setProfileFields] = useState<Record<string, string>>({})
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordFields, setPasswordFields] = useState<Record<string, string>>({})
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordSubmitting, setPasswordSubmitting] = useState(false)

  const memberSince = useMemo(
    () =>
      new Date(user.createdAt).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      }),
    [user.createdAt],
  )

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileSubmitting(true)
    setProfileError(null)
    setProfileFields({})
    setProfileSuccess(null)

    try {
      const updated = await userService.updateProfile({ displayName, bio })
      setUser(updated)
      setDisplayName(updated.displayName)
      setBio(updated.bio)
      setProfileSuccess('Profil mis à jour avec succès.')
    } catch (error) {
      setProfileError(errorMessage(error))
      setProfileFields(errorFields(error))
    } finally {
      setProfileSubmitting(false)
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const newPassword = String(data.get('newPassword') ?? '')
    const confirmPassword = String(data.get('confirmPassword') ?? '')

    if (newPassword !== confirmPassword) {
      setPasswordFields({ confirmPassword: 'Les mots de passe ne correspondent pas.' })
      return
    }

    setPasswordSubmitting(true)
    setPasswordError(null)
    setPasswordFields({})
    setPasswordSuccess(null)

    try {
      await userService.changePassword({
        currentPassword: String(data.get('currentPassword') ?? ''),
        newPassword,
      })
      form.reset()
      setPasswordSuccess('Mot de passe mis à jour. Les autres sessions ont été déconnectées.')
    } catch (error) {
      setPasswordError(errorMessage(error))
      setPasswordFields(errorFields(error))
    } finally {
      setPasswordSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 lg:py-14">
      <PageHeader
        eyebrow="Mon compte"
        title="Paramètres"
        description="Gérez votre profil public, votre mot de passe et vos informations."
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-6">
            <div className="flex items-center gap-4">
              <Avatar name={user.displayName} src={user.avatarUrl} size="xl" />
              <div className="min-w-0">
                <p className="truncate font-serif text-lg tracking-[-0.01em] text-bone-100">
                  {user.displayName}
                </p>
                <p className="truncate text-sm text-mist-400">@{user.username}</p>
              </div>
            </div>
            <p className="mt-4 border-t border-white/8 pt-4 text-xs text-mist-400">
              Membre depuis {memberSince}
            </p>
            <Link
              to={`/u/${user.username}`}
              className="mt-4 inline-flex text-xs font-semibold text-ember-400 transition-colors hover:text-ember-300"
            >
              Voir mon profil public
            </Link>
          </div>

          <p className="mt-4 px-1 text-[11px] leading-5 text-mist-400">
            Votre nom affiché et votre bio apparaissent sur chaque animation publiée.
          </p>
        </aside>

        <div className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-ink-900/50 p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-xl font-normal tracking-[-0.01em] text-bone-100">
                Profil public
              </h2>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                Visible par tous
              </span>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleProfileSubmit} noValidate>
              <Input
                label="Nom affiché"
                name="displayName"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={50}
                required
                error={profileFields.displayName}
                hint="C'est le nom visible sur vos animations et votre profil."
              />

              <Textarea
                label="Bio"
                name="bio"
                rows={4}
                maxLength={300}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Parlez de votre univers, de vos outils, de vos inspirations…"
                error={profileFields.bio}
                hint={`${bio.length}/300 caractères.`}
              />

              {profileError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300"
                >
                  {profileError}
                </p>
              ) : null}
              {profileSuccess ? (
                <p
                  role="status"
                  className="rounded-xl border border-ember-400/25 bg-ember-400/10 px-3.5 py-3 text-xs text-ember-300"
                >
                  {profileSuccess}
                </p>
              ) : null}

              <Button type="submit" disabled={profileSubmitting}>
                {profileSubmitting ? 'Enregistrement…' : 'Enregistrer le profil'}
              </Button>
            </form>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-900/50 p-6 sm:p-7">
            <h2 className="font-serif text-xl font-normal tracking-[-0.01em] text-bone-100">
              Changer de mot de passe
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-mist-400">
              Pour votre sécurité, toutes vos autres sessions seront déconnectées.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handlePasswordSubmit} noValidate>
              <Input
                label="Mot de passe actuel"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                error={passwordFields.currentPassword}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nouveau mot de passe"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  hint="8 caractères minimum."
                  error={passwordFields.newPassword}
                />
                <Input
                  label="Confirmer le nouveau mot de passe"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  error={passwordFields.confirmPassword}
                />
              </div>

              {passwordError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300"
                >
                  {passwordError}
                </p>
              ) : null}
              {passwordSuccess ? (
                <p
                  role="status"
                  className="rounded-xl border border-ember-400/25 bg-ember-400/10 px-3.5 py-3 text-xs text-ember-300"
                >
                  {passwordSuccess}
                </p>
              ) : null}

              <Button type="submit" variant="secondary" disabled={passwordSubmitting}>
                {passwordSubmitting ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
