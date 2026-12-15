import type { ReactNode } from 'react'

type AuthShellProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="mx-auto grid w-full max-w-md gap-6 px-5 py-12 sm:py-16 md:max-w-5xl md:grid-cols-[1.04fr_0.96fr]">
      <div className="relative overflow-hidden rounded-[1.35rem] border border-white/10 bg-ink-900/70 p-7 sm:p-9">
        <div className="relative">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ember-400">
            Espace membre
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.02] tracking-[-0.015em] text-bone-100">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-mist-400">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer ? (
            <div className="mt-7 border-t border-white/8 pt-5 text-sm text-mist-400">{footer}</div>
          ) : null}
        </div>
      </div>

      <aside className="relative hidden overflow-hidden rounded-[1.35rem] border border-white/10 bg-ink-900 md:flex md:flex-col">
        <div className="p-4">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-950">
            <img
              src="/demo/loop-02.gif"
              alt=""
              aria-hidden="true"
              className="aspect-video w-full object-cover"
            />
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-end p-7 pt-2">
          <p className="font-serif text-3xl font-normal leading-[1.05] tracking-tight text-bone-100">
            Chaque boucle
            <br />
            trouve son public.
          </p>
          <p className="mt-2 max-w-xs text-sm leading-6 text-mist-300">
            Publiez, mesurez, recommencez. Duc Motion garde vos fichiers et votre audience au même
            endroit.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {['50 Mo max', '60 s max', 'GIF · MP4 · WebM'].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-mist-200 backdrop-blur-md"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
