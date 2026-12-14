import type { ReactNode } from 'react'

type AuthShellProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <div className="rounded-3xl border border-white/10 bg-ink-850/80 p-7 shadow-2xl shadow-black/30 sm:p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-mist-400">{subtitle}</p>
        <div className="mt-7">{children}</div>
      </div>
      {footer ? <div className="mt-5 text-center text-sm text-mist-400">{footer}</div> : null}
    </div>
  )
}
