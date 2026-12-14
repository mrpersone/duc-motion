import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/layout/AuthShell'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../lib/usePageTitle'

export default function Login() {
  usePageTitle('Connexion')
  const [notice, setNotice] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(true)
  }

  return (
    <AuthShell
      title="Bon retour parmi nous"
      subtitle="Connectez-vous pour retrouver vos animations, vos likes et vos abonnements."
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-acid-400 hover:text-acid-500">
            Créer un compte
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input label="Email" name="email" type="email" autoComplete="email" required placeholder="vous@exemple.com" />
        <Input
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          placeholder="8 caractères minimum"
        />
        <Button type="submit" className="w-full">
          Se connecter
        </Button>
        {notice ? (
          <p className="rounded-xl border border-acid-400/25 bg-acid-400/10 px-3.5 py-3 text-xs leading-5 text-acid-400">
            L'authentification sera bientôt activée : la connexion sera reliée à l'API à l'étape
            suivante du projet.
          </p>
        ) : null}
      </form>
    </AuthShell>
  )
}
