import type { Animation } from '../../types'

export function AnimationPlayer({ animation }: { animation: Animation }) {
  const isVideo = animation.mimeType.startsWith('video/')

  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900 p-1.5">
      <div className="aspect-video overflow-hidden rounded-xl bg-black">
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
            className="size-full object-contain"
          />
        )}
      </div>
    </div>
  )
}
