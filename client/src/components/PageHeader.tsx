import type { ReactNode } from 'react'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}

/**
 * En-tête de page commun : même rythme typographique et même respiration
 * sur toutes les pages. Évite la duplication de balisage.
 */
export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-white/8 pb-8">
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-mist-400">
            <span className="size-1.5 rounded-full bg-ember-400" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-4 font-serif text-5xl font-normal leading-[0.98] tracking-[-0.02em] text-bone-100 sm:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-xl text-sm leading-6 text-mist-400">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 pb-1">{action}</div> : null}
    </header>
  )
}
