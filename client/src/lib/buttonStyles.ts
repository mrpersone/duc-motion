import { cn } from './cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-200 ease-smooth outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-bone-100 text-ink-950 hover:bg-bone-50 disabled:bg-bone-100/15 disabled:text-mist-400',
  secondary:
    'border border-white/15 bg-transparent text-bone-100 hover:border-white/35 hover:bg-white/[0.04]',
  outline: 'border border-ember-400/60 text-ember-300 hover:border-ember-400 hover:bg-ember-400/10',
  ghost: 'text-mist-300 hover:bg-white/[0.05] hover:text-bone-100',
  danger: 'border border-rose-500/40 text-rose-300 hover:border-rose-500/70 hover:bg-rose-500/10',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
}

export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}
