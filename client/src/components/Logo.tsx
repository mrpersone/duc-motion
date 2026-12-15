import { Play } from './icons'
import { cn } from '../lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="grid size-8 place-items-center rounded-[0.5rem] bg-ember-400 text-ink-950">
        <Play className="size-3.5" />
      </span>
      <span className="font-serif text-[1.35rem] leading-none tracking-[-0.01em] text-bone-100">
        Duc<em>Motion</em>
      </span>
    </span>
  )
}
