import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type EmptyStateProps = {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 px-6 py-16 text-center',
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full border border-white/10 text-ember-400">
        {icon}
      </span>
      <h3 className="mt-5 font-serif text-2xl font-normal tracking-[-0.01em] text-bone-100">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-mist-400">{description}</p>
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  )
}
