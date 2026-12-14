import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { formatCount, formatDuration, formatRelativeDate } from '../../lib/format'
import type { Animation } from '../../types'
import { Eye, Heart, HeartFilled, Play } from '../icons'
import { Avatar } from '../ui/Avatar'

const fallbackArt =
  'bg-[radial-gradient(circle_at_25%_20%,#8b5cf6,transparent_45%),radial-gradient(circle_at_75%_75%,#c8ff4d,transparent_50%),linear-gradient(150deg,#1b1230,#0c0a14)]'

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
    <article className="group overflow-hidden rounded-2xl border border-white/8 bg-ink-850/70 transition hover:-translate-y-0.5 hover:border-acid-400/35 hover:bg-ink-800">
      <Link to={`/a/${animation.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-acid-400">
        <div className={cn('relative aspect-video overflow-hidden', !poster && fallbackArt)}>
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
              className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          )}

          {!poster ? (
            <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm">
              <Play />
            </span>
          ) : null}

          <span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" aria-hidden="true" />

          <span className="absolute left-2.5 top-2.5 rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur">
            {animation.category}
          </span>

          {duration ? (
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[11px] text-white/90">
              {duration}
            </span>
          ) : null}

          {!animation.downloadsEnabled ? (
            <span className="absolute bottom-2.5 left-2.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-mist-300">
              Sans téléchargement
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex gap-3 p-3.5">
        <Avatar name={animation.author.displayName} src={animation.author.avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <Link to={`/a/${animation.id}`} className="block">
            <h3 className="truncate font-display text-sm font-semibold text-white hover:text-acid-400">
              {animation.title}
            </h3>
          </Link>
          <Link
            to={`/u/${animation.author.username}`}
            className="block truncate text-xs text-mist-400 hover:text-mist-300"
          >
            @{animation.author.username}
          </Link>
          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-mist-400">
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" />
              {formatCount(animation.views)}
            </span>
            <span className="inline-flex items-center gap-1">
              {animation.likedByMe ? (
                <HeartFilled className="size-3.5 text-acid-400" />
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
