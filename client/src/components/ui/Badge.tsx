import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Tone = 'neutral' | 'acid' | 'grape' | 'danger'

const tones: Record<Tone, string> = {
  neutral: 'border-white/10 bg-white/5 text-mist-300',
  acid: 'border-acid-400/25 bg-acid-400/10 text-acid-400',
  grape: 'border-grape-400/30 bg-grape-500/15 text-grape-400',
  danger: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
