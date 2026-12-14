export const ACCEPTED_MIME_TYPES = ['video/mp4', 'video/webm', 'image/gif', 'image/webp']
export const MAX_FILE_BYTES = 50 * 1024 * 1024
export const MAX_DURATION_SEC = 60

export type FileCheck = { ok: true } | { ok: false; message: string }

export function checkAnimationFile(file: File): FileCheck {
  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    return {
      ok: false,
      message: 'Format non pris en charge. Utilisez un MP4, WebM, GIF ou WebP animé.',
    }
  }

  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, message: 'Le fichier dépasse la limite de 50 Mo.' }
  }

  return { ok: true }
}

export interface MediaInspection {
  durationSec: number | null
  thumbnail: File | null
}

export function isVideoFile(file: File): boolean {
  return file.type.startsWith('video/')
}

function waitForEvent(target: HTMLMediaElement, event: string, timeoutMs = 8000): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup()
      reject(new Error(`Délai dépassé en attendant « ${event} ».`))
    }, timeoutMs)

    const onEvent = () => {
      cleanup()
      resolve()
    }

    const onError = () => {
      cleanup()
      reject(new Error('Impossible de lire ce fichier vidéo.'))
    }

    function cleanup() {
      window.clearTimeout(timer)
      target.removeEventListener(event, onEvent)
      target.removeEventListener('error', onError)
    }

    target.addEventListener(event, onEvent)
    target.addEventListener('error', onError)
  })
}

async function resolveDuration(video: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration
  }

  // Certains WebM produits par MediaRecorder n'exposent pas leur durée
  // tant qu'on n'a pas forcé un déplacement très loin dans la timeline.
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      cleanup()
      resolve(0)
    }, 3000)

    const onChange = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        const duration = video.duration
        cleanup()
        video.currentTime = 0
        resolve(duration)
      }
    }

    function cleanup() {
      window.clearTimeout(timer)
      video.removeEventListener('durationchange', onChange)
    }

    video.addEventListener('durationchange', onChange)
    video.currentTime = 1e7
  })
}

async function captureThumbnail(video: HTMLVideoElement, duration: number): Promise<File | null> {
  if (!video.videoWidth || !video.videoHeight) return null

  const seekTo = Math.min(Math.max(duration * 0.25, 0.1), Math.max(duration - 0.05, 0.1))
  video.currentTime = seekTo

  try {
    await waitForEvent(video, 'seeked', 5000)
  } catch {
    return null
  }

  const scale = Math.min(1, 1280 / video.videoWidth)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale))

  const context = canvas.getContext('2d')
  if (!context) return null

  context.drawImage(video, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((value) => resolve(value), 'image/jpeg', 0.82)
  })

  if (!blob) return null
  return new File([blob], 'miniature.jpg', { type: 'image/jpeg' })
}

export async function inspectMedia(file: File): Promise<MediaInspection> {
  if (!isVideoFile(file)) {
    return { durationSec: null, thumbnail: null }
  }

  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.muted = true
  video.playsInline = true
  video.src = url

  try {
    await waitForEvent(video, 'loadedmetadata')

    const duration = await resolveDuration(video)
    if (!duration) return { durationSec: null, thumbnail: null }

    const thumbnail = await captureThumbnail(video, duration)
    return { durationSec: Math.round(duration * 10) / 10, thumbnail }
  } catch {
    return { durationSec: null, thumbnail: null }
  } finally {
    video.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}

export function mediaUrlPreview(file: File): string {
  return URL.createObjectURL(file)
}
