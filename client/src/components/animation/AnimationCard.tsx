import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { formatCount, formatDuration, formatRelativeDate } from '../../lib/format'
import type { Animation } from '../../types'
import { Eye, Heart, HeartFilled, Play } from '../icons'
import { Avatar } from '../ui/Avatar'

const fallbackArt =
  'bg-[radial-gradient(circle_at_30%_25%,#ff6a3d,transparent_45%),radial-gradient(circle_at_75%_70%,#8a7746,transparent_50%),linear-gradient(150deg,#1a1713,#0b0a09)]'

export function AnimationCard({ animation }: { animation: Animation }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const isVideo = animation.mimeType.startsWith('video/')
  const duration = formatDuration(animation.durationSec)
  const poster = animation.thumbnailUrl ?? (isVideo ? undefined : animation.fileUrl)

  function handleEnter(event: MouseEvent<HTMLVideoElement>) {
    const video = event.currentTarget
    video.play().catch(() => undefined)
  }

  function handleLeave(event: MouseEvent<HTMLVideoElement>) {
    const video = event.currentTarget
    video.pause()
    video.currentTime = 0
  }

  return (
    <article className="group relative rounded-2xl border border-white/8 bg-ink-900/50 p-1.5 transition-[transform,border-color,background-color] duration-300 ease-smooth hover:-translate-y-0.5 hover:border-ember-400/35 hover:bg-ink-900">
      <Link
        to={`/a/${animation.id}`}
        className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
      >
        <div className={cn('relative aspect-video overflow-hidden rounded-xl bg-ink-900', !poster && fallbackArt)}>
          {isVideo ? (
            <video
              ref={videoRef}
              src={animation.fileUrl}
              poster={poster}
              muted
              loop
              playsInline
              preload="none"
              onMouseEnter={handleEnter}
              onMouseLeave={handleLeave}
              className="size-full object-cover"
            />
          ) : (
            <img
              src={poster}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
            />
          )}

          {!poster ? (
            <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-white/15 text-bone-100 backdrop-blur-sm">
              <Play />
            </span>
          ) : null}

          <span
            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
            aria-hidden="true"
          />
          <span
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
            aria-hidden="true"
          />

          <span className="absolute left-2.5 top-2.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-bone-100/90 backdrop-blur-md">
            {animation.category}
          </span>

          {!animation.downloadsEnabled ? (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-mist-300 backdrop-blur-md">
              Sans téléchargement
            </span>
          ) : null}

          {duration ? (
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-bone-100/90 backdrop-blur-md">
              {duration}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex gap-3 px-2.5 pb-2 pt-3">
        <Avatar name={animation.author.displayName} src={animation.author.avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <Link to={`/a/${animation.id}`} className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70">
            <h3 className="truncate font-display text-sm font-semibold tracking-tight text-bone-100 transition-colors group-hover:text-ember-300">
              {animation.title}
            </h3>
          </Link>
          <Link
            to={`/u/${animation.author.username}`}
            className="block truncate text-xs text-mist-400 transition-colors hover:text-mist-200"
          >
            @{animation.author.username}
          </Link>
          <div className="mt-2 flex items-center gap-3 text-[11px] tabular-nums text-mist-400">
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" />
              {formatCount(animation.views)}
            </span>
            <span className="inline-flex items-center gap-1">
              {animation.likedByMe ? (
                <HeartFilled className="size-3.5 text-ember-400" />
              ) : (
                <Heart className="size-3.5" />
              )}
              {formatCount(animation.likesCount)}
            </span>
            <span className="ml-auto">{formatRelativeDate(animation.createdAt)}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
