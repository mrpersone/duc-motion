import { cn } from '../../lib/cn'
import type { Animation } from '../../types'

export function AnimationPlayer({ animation }: { animation: Animation }) {
  const isVideo = animation.mimeType.startsWith('video/')

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
      <div className="aspect-video">
        {isVideo ? (
          <video
            key={animation.id}
            src={animation.fileUrl}
            poster={animation.thumbnailUrl ?? undefined}
            controls
            loop
            playsInline
            className="size-full object-contain"
          >
            Votre navigateur ne prend pas en charge la lecture vidéo.
          </video>
        ) : (
          <img
            src={animation.fileUrl}
            alt={animation.title}
            className={cn('size-full object-contain')}
          />
        )}
      </div>
    </div>
  )
}
