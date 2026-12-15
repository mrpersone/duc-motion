import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useAuth } from '../context/auth-context'
import { errorFields, errorMessage } from '../lib/errors'
import { usePageTitle } from '../lib/usePageTitle'

export default function Register() {
  usePageTitle('Créer un compte')
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    const confirmPassword = String(form.get('confirmPassword') ?? '')

    if (password !== confirmPassword) {
      setFields({ confirmPassword: 'Les mots de passe ne correspondent pas.' })
      return
    }

    setSubmitting(true)
    setError(null)
    setFields({})

    try {
      await register({
        username: String(form.get('username') ?? ''),
        email: String(form.get('email') ?? ''),
        password,
      })
      navigate('/', { replace: true })
    } catch (submitError) {
      setError(errorMessage(submitError))
      setFields(errorFields(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Rejoindre Duc Motion"
      subtitle="Créez votre compte gratuitement et donnez du mouvement à vos idées."
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-ember-400 hover:text-ember-500">
            Se connecter
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Input
          label="Nom de créateur"
          name="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={24}
          placeholder="ex. studio.duck"
          hint="3 à 24 caractères : lettres, chiffres, points et tirets."
          error={fields.username}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="vous@exemple.com"
          error={fields.email}
        />
        <Input
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="8 caractères minimum"
          error={fields.password}
        />
        <Input
          label="Confirmer le mot de passe"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Retapez votre mot de passe"
          error={fields.confirmPassword}
        />

        {error ? (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-5 text-rose-300">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Création…' : 'Créer mon compte'}
        </Button>
      </form>
    </AuthShell>
  )
}
