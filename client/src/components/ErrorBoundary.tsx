import { Component, type ErrorInfo, type ReactNode } from 'react'
import { buttonStyles } from '../lib/buttonStyles'
import { Logo } from './Logo'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Filet de sécurité global : une erreur de rendu affiche un écran lisible
 * plutôt qu'une page blanche, sans exposer la trace technique.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erreur inattendue dans l’interface', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="grid min-h-svh place-items-center px-5 py-16">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-ink-900 p-8 text-center">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h1 className="mt-6 font-serif text-3xl font-normal tracking-[-0.01em] text-bone-100">
            Un petit accroc dans l’animation
          </h1>
          <p className="mt-3 text-sm leading-6 text-mist-400">
            Une erreur inattendue est survenue. Vos données sont intactes : rechargez la page pour
            reprendre là où vous étiez.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={buttonStyles('primary', 'md', 'mt-6')}
          >
            Recharger la page
          </button>
        </div>
      </div>
    )
  }
}
