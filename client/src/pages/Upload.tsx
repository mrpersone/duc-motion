import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimationPlayer } from '../components/animation/AnimationPlayer'
import { ArrowRight, Close, Film, UploadCloud } from '../components/icons'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useAuth } from '../context/auth-context'
import { errorFields, errorMessage } from '../lib/errors'
import { formatBytes, formatDuration } from '../lib/format'
import { MAX_DURATION_SEC, MAX_FILE_BYTES, checkAnimationFile, inspectMedia, isVideoFile } from '../lib/media'
import { usePageTitle } from '../lib/usePageTitle'
import { animationService } from '../services/animations'

const categories = [
  { value: 'Animation', label: 'Animation' },
  { value: '3D', label: '3D' },
  { value: 'Motion design', label: 'Motion design' },
  { value: 'Court-métrage', label: 'Court-métrage' },
  { value: 'Autre', label: 'Autre' },
]

const rules = [
  'MP4, WebM, GIF ou WebP animé.',
  '50 Mo maximum, 60 secondes maximum.',
  'Miniature extraite automatiquement de la vidéo.',
  'Téléchargement activé par défaut, désactivable ci-dessous.',
]

function titleFromFileName(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

export default function Upload() {
  usePageTitle('Publier une animation')
  const { user } = useAuth()
  const navigate = useNavigate()

  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null)
  const [durationSec, setDurationSec] = useState<number | null>(null)
  const [inspecting, setInspecting] = useState(false)
  const [dragging, setDragging] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Animation')
  const [tags, setTags] = useState('')
  const [downloadsEnabled, setDownloadsEnabled] = useState(true)

  const [fileError, setFileError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailUrl(null)
      return
    }
    const url = URL.createObjectURL(thumbnail)
    setThumbnailUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [thumbnail])

  if (!user) return null

  async function acceptFile(candidate: File) {
    setError(null)
    setFields({})
    setFileError(null)

    const check = checkAnimationFile(candidate)
    if (!check.ok) {
      setFileError(check.message)
      return
    }

    setInspecting(true)
    setFile(candidate)
    setThumbnail(null)
    setDurationSec(null)
    if (!title.trim()) setTitle(titleFromFileName(candidate.name))

    const inspection = await inspectMedia(candidate)
    setInspecting(false)

    if (isVideoFile(candidate) && !inspection.durationSec) {
      setFileError("Impossible de lire la durée de cette vidéo. Essayez un autre fichier ou convertissez-la en MP4/WebM.")
      setFile(null)
      return
    }

    if (inspection.durationSec && inspection.durationSec > MAX_DURATION_SEC) {
      setFileError(
        `Cette animation dure ${formatDuration(inspection.durationSec)}. La durée maximale est de ${MAX_DURATION_SEC} secondes.`,
      )
      setFile(null)
      return
    }

    setDurationSec(inspection.durationSec)
    setThumbnail(inspection.thumbnail)
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const candidate = event.target.files?.[0]
    if (candidate) void acceptFile(candidate)
    event.target.value = ''
  }

  async function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const candidate = event.dataTransfer.files?.[0]
    if (candidate) await acceptFile(candidate)
  }

  function resetFile() {
    setFile(null)
    setThumbnail(null)
    setDurationSec(null)
    setFileError(null)
    setFields((current) => {
      const next = { ...current }
      delete next.file
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setFields({})

    if (!file) {
      setFileError('Choisissez une animation à publier.')
      return
    }

    setSubmitting(true)
    setProgress(0)

    try {
      const animation = await animationService.create(
        {
          title,
          description,
          category,
          tags,
          durationSec,
          downloadsEnabled,
          file,
          thumbnail,
        },
        (ratio) => setProgress(ratio),
      )
      navigate(`/a/${animation.id}`)
    } catch (submitError) {
      const message = errorMessage(submitError)
      const nextFields = errorFields(submitError)
      setError(message)
      setFields(nextFields)
      if (nextFields.file) setFileError(nextFields.file)
      setSubmitting(false)
    }
  }

  const previewAnimation = file
    ? {
        id: 'preview',
        title: title || 'Aperçu',
        description: '',
        category,
        tags: [],
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        durationSec,
        thumbnailUrl,
        views: 0,
        downloadsEnabled,
        createdAt: '',
        updatedAt: '',
        fileUrl: previewUrl ?? '',
        author: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
        },
        likesCount: 0,
        downloadsCount: 0,
        likedByMe: false,
      }
    : null

  const duration = formatDuration(durationSec)

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 lg:py-14">
      <PageHeader
        eyebrow="Publication"
        title="Publier une animation"
        description={`Bonjour ${user.displayName}. Ajoutez votre création, donnez-lui un titre et choisissez si elle peut être téléchargée.`}
      />

      <form className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]" onSubmit={handleSubmit} noValidate>
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-ink-900/50 p-5 sm:p-6">
            <h2 className="flex items-center gap-3 font-serif text-xl font-normal tracking-[-0.01em] text-bone-100">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-ember-400/30 bg-ember-400/10 text-xs font-semibold tabular-nums text-ember-300">
                1
              </span>
              Votre fichier
            </h2>
            <p className="mt-1 text-xs text-mist-400">
              MP4, WebM, GIF ou WebP animé · {formatBytes(MAX_FILE_BYTES)} maximum · {MAX_DURATION_SEC} s maximum
            </p>

            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,image/gif,image/webp"
              onChange={handleInputChange}
              className="sr-only"
              aria-label="Choisir un fichier d'animation"
            />

            {!file ? (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`mt-4 rounded-xl border border-dashed px-6 py-10 text-center transition-[border-color,background-color] duration-300 ${
                  dragging
                    ? 'border-ember-400/70 bg-ember-400/[0.06]'
                    : 'border-white/14 bg-ink-950/40 hover:border-white/30 hover:bg-white/[0.02]'
                }`}
              >
                <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-ember-400">
                  <UploadCloud className="size-6" />
                </span>
                <p className="mt-4 text-sm font-medium text-bone-100">
                  Glissez votre animation ici
                </p>
                <p className="mt-1 text-xs text-mist-400">ou sélectionnez un fichier sur votre ordinateur</p>
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-4"
                  onClick={() => inputRef.current?.click()}
                >
                  Choisir un fichier
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-950/50 p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ember-400/10 text-ember-400 ring-1 ring-ember-400/20">
                    <Film />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-bone-100">{file.name}</p>
                    <p className="text-xs text-mist-400">
                      {formatBytes(file.size)}
                      {duration ? ` · ${duration}` : isVideoFile(file) ? '' : ' · image animée'}
                      {inspecting ? ' · analyse…' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetFile}
                    aria-label="Retirer le fichier"
                    className="grid size-8 place-items-center rounded-lg text-mist-400 transition hover:bg-white/5 hover:text-bone-100"
                  >
                    <Close className="size-4" />
                  </button>
                </div>

                {previewAnimation && previewUrl ? <AnimationPlayer animation={previewAnimation} /> : null}
              </div>
            )}

            {fileError ? (
              <p role="alert" className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300">
                {fileError}
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-900/50 p-5 sm:p-6">
            <h2 className="flex items-center gap-3 font-serif text-xl font-normal tracking-[-0.01em] text-bone-100">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-ember-400/30 bg-ember-400/10 text-xs font-semibold tabular-nums text-ember-300">
                2
              </span>
              Les informations
            </h2>

            <div className="mt-4 space-y-4">
              <Input
                label="Titre"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                required
                placeholder="ex. Boucle vive"
                error={fields.title}
                hint={`${title.length}/80 caractères.`}
              />

              <Textarea
                label="Description"
                name="description"
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={500}
                placeholder="Racontez votre processus, votre inspiration, les outils utilisés…"
                error={fields.description}
                hint={`${description.length}/500 caractères.`}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Catégorie"
                  name="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  options={categories}
                  error={fields.category}
                />
                <Input
                  label="Tags"
                  name="tags"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  maxLength={200}
                  placeholder="boucle, minimal, blender"
                  hint="Séparez les tags par des virgules (8 maximum)."
                  error={fields.tags}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-900/50 p-5 sm:p-6">
            <h2 className="flex items-center gap-3 font-serif text-xl font-normal tracking-[-0.01em] text-bone-100">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-ember-400/30 bg-ember-400/10 text-xs font-semibold tabular-nums text-ember-300">
                3
              </span>
              Téléchargement
            </h2>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-ink-950/40 p-4 transition-colors hover:border-white/20">
              <input
                type="checkbox"
                checked={downloadsEnabled}
                onChange={(event) => setDownloadsEnabled(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-ember-400"
              />
              <span>
                <span className="block text-sm font-medium text-bone-100">Autoriser le téléchargement</span>
                <span className="mt-1 block text-xs leading-5 text-mist-400">
                  Activé par défaut. Si vous le désactivez, l’API refusera toute demande de
                  téléchargement de cette animation.
                </span>
              </span>
            </label>
          </section>

          {error ? (
            <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs leading-5 text-rose-300">
              {error}
            </p>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-5">
            <h2 className="font-serif text-lg font-normal tracking-[-0.01em] text-bone-100">Aperçu de la miniature</h2>
            <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-white/10 bg-ink-900">
              {thumbnailUrl ? (
                <img src={thumbnailUrl} alt="Miniature extraite de la vidéo" className="size-full object-cover" />
              ) : previewUrl && file && !isVideoFile(file) ? (
                <img src={previewUrl} alt="Aperçu de l'image animée" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-xs text-mist-400">
                  {inspecting ? 'Extraction…' : 'Aucune miniature'}
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-4 text-mist-400">
              Une image est extraite automatiquement de la vidéo pour illustrer la carte.
            </p>

            {file ? (
              <div className="mt-4 space-y-2 border-t border-white/8 pt-4 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-mist-400">Fichier</span>
                  <span className="truncate text-mist-200">{file.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-mist-400">Format</span>
                  <span className="text-mist-200">{file.type}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-mist-400">Poids</span>
                  <span className="text-mist-200">{formatBytes(file.size)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-mist-400">Durée</span>
                  <span className="text-mist-200">{duration ?? 'Image animée'}</span>
                </div>
              </div>
            ) : null}

            {submitting ? (
              <div className="mt-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-ember-400 transition-[width] duration-200"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-right text-[11px] text-mist-400">
                  {Math.round(progress * 100)} %
                </p>
              </div>
            ) : null}

            <Button type="submit" className="mt-4 w-full" disabled={submitting || inspecting || !file}>
              {submitting ? 'Publication…' : 'Publier mon animation'}
              {!submitting ? <ArrowRight /> : null}
            </Button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-900/50 p-5">
            <h2 className="font-serif text-lg font-normal tracking-[-0.01em] text-bone-100">Règles d'envoi</h2>
            <ul className="mt-3 space-y-2.5">
              {rules.map((rule) => (
                <li key={rule} className="flex gap-2.5 text-xs leading-5 text-mist-400">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ember-400" aria-hidden="true" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </form>
    </div>
  )
}
