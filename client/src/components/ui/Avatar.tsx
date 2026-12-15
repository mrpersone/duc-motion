import { cn } from '../../lib/cn'

/*
 * Avatars générés : dégradés sourds et terreux, jamais de néon. Le nom
 * détermine la teinte, donc l'avatar reste stable d'une page à l'autre.
 */
const palettes = [
  'from-[#ff8a5c] to-[#c2411c]',
  'from-[#d8c79a] to-[#8a7746]',
  'from-[#a9bcc4] to-[#4e6670]',
  'from-[#d9a7b0] to-[#93525f]',
  'from-[#b0bfa1] to-[#5f7253]',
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
        'grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-medium text-ink-950 ring-1 ring-white/10',
        paletteFor(name),
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
