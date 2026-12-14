import { Play } from './icons'
import { cn } from '../lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-acid-400 text-ink-950 shadow-[0_0_28px_rgb(200_255_77/0.35)]">
        <Play />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Duc<span className="text-acid-400">Motion</span>
      </span>
    </span>
  )
}
