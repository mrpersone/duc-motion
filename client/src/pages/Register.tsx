import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../lib/usePageTitle'

export default function Register() {
  usePageTitle('Créer un compte')
  const [notice, setNotice] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(true)
  }

  return (
    <AuthShell
      title="Rejoindre Duc Motion"
      subtitle="Créez votre compte gratuitement et donnez du mouvement à vos idées."
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-acid-400 hover:text-acid-500">
            Se connecter
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="Nom de créateur"
          name="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={24}
          placeholder="ex. studio.duck"
          hint="3 à 24 caractères : lettres, chiffres, points et tirets."
        />
        <Input label="Email" name="email" type="email" autoComplete="email" required placeholder="vous@exemple.com" />
        <Input
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="8 caractères minimum"
        />
        <Input
          label="Confirmer le mot de passe"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Retapez votre mot de passe"
        />
        <Button type="submit" className="w-full">
          Créer mon compte
        </Button>
        {notice ? (
          <p className="rounded-xl border border-acid-400/25 bg-acid-400/10 px-3.5 py-3 text-xs leading-5 text-acid-400">
            L'inscription sera bientôt activée : elle sera reliée à l'API à l'étape suivante du
            projet.
          </p>
        ) : null}
      </form>
    </AuthShell>
  )
}
