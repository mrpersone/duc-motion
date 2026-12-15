import type { Animation } from '../../types'
import { AnimationCard } from './AnimationCard'

export function AnimationGrid({ animations }: { animations: Animation[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {animations.map((animation) => (
        <AnimationCard key={animation.id} animation={animation} />
      ))}
    </div>
  )
}

export function AnimationGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-2xl border border-white/8 bg-ink-900/50 p-1.5">
          <div className="aspect-video animate-pulse rounded-xl bg-white/5" />
          <div className="flex gap-3 px-2.5 pb-2 pt-3">
            <span className="size-9 shrink-0 animate-pulse rounded-full bg-white/5" />
            <div className="flex-1 space-y-2 py-1">
              <span className="block h-3 w-3/4 animate-pulse rounded bg-white/5" />
              <span className="block h-2.5 w-1/2 animate-pulse rounded bg-white/5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
