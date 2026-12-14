import { cn } from '../../lib/cn'

const palettes = [
  'from-grape-400 to-punch-400',
  'from-acid-400 to-emerald-400',
  'from-sky-400 to-grape-400',
  'from-orange-400 to-rose-400',
  'from-cyan-400 to-blue-500',
]

type AvatarProps = {
  name: string
  src?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  sm: 'size-7 text-[10px]',
  md: 'size-9 text-xs',
  lg: 'size-12 text-sm',
  xl: 'size-20 text-xl',
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase()
}

function paletteFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997
  return palettes[hash % palettes.length]!
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={`Avatar de ${name}`}
        className={cn('shrink-0 rounded-full object-cover ring-1 ring-white/15', sizes[size], className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-semibold text-ink-950 ring-1 ring-white/15',
        paletteFor(name),
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
