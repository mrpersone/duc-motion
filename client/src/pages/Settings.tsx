import { useMemo, useState, type FormEvent } from 'react'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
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
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-acid-400">Mon compte</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Paramètres</h1>
      <p className="mt-2 text-sm text-mist-400">Gérez votre profil public, votre mot de passe et vos informations.</p>

      <div className="mt-9 space-y-6">
        <section className="rounded-2xl border border-white/10 bg-ink-850/70 p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={user.displayName} src={user.avatarUrl} size="xl" />
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold text-white">{user.displayName}</p>
              <p className="text-sm text-mist-400">@{user.username}</p>
              <p className="mt-1 text-xs text-mist-400">Membre depuis {memberSince}</p>
            </div>
          </div>

          <form className="mt-7 space-y-4" onSubmit={handleProfileSubmit} noValidate>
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

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <label htmlFor="bio" className="text-sm font-medium text-mist-300">
                  Bio
                </label>
                <span className="text-xs text-mist-400">{bio.length}/300</span>
              </div>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={300}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Parlez de votre univers, de vos outils, de vos inspirations…"
                className="w-full resize-y rounded-xl border border-white/10 bg-ink-900/80 px-3.5 py-2.5 text-sm text-white placeholder:text-mist-400/60 transition focus:border-acid-400/60 focus:outline-none focus:ring-2 focus:ring-acid-400/20"
              />
              {profileFields.bio ? <p className="text-xs text-rose-400">{profileFields.bio}</p> : null}
            </div>

            {profileError ? (
              <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300">
                {profileError}
              </p>
            ) : null}
            {profileSuccess ? (
              <p role="status" className="rounded-xl border border-acid-400/25 bg-acid-400/10 px-3.5 py-3 text-xs text-acid-400">
                {profileSuccess}
              </p>
            ) : null}

            <Button type="submit" disabled={profileSubmitting}>
              {profileSubmitting ? 'Enregistrement…' : 'Enregistrer le profil'}
            </Button>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-ink-850/70 p-6 sm:p-7">
          <h2 className="font-display text-lg font-semibold text-white">Changer de mot de passe</h2>
          <p className="mt-1 text-sm text-mist-400">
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

            {passwordError ? (
              <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300">
                {passwordError}
              </p>
            ) : null}
            {passwordSuccess ? (
              <p role="status" className="rounded-xl border border-acid-400/25 bg-acid-400/10 px-3.5 py-3 text-xs text-acid-400">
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
  )
}
