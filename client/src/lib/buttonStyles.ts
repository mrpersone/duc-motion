import { cn } from './cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-acid-400 text-ink-950 hover:bg-acid-500',
  secondary: 'border border-white/12 bg-white/5 text-white hover:border-white/25 hover:bg-white/10',
  outline: 'border border-acid-400/40 text-acid-400 hover:bg-acid-400/10',
  ghost: 'text-mist-300 hover:bg-white/5 hover:text-white',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
}

export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}
