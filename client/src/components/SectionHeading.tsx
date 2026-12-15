import type { ReactNode } from 'react'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}

export function SectionHeading({ eyebrow, title, description, action }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-white/8 pb-5">
      <div>
        {eyebrow ? (
          <p className="mb-2.5 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-mist-400">
            <span className="size-1.5 rounded-full bg-ember-400" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-serif text-3xl font-normal leading-[1.05] tracking-[-0.015em] text-bone-100 sm:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-2.5 max-w-2xl text-sm leading-6 text-mist-400">{description}</p> : null}
      </div>
      {action ? <div className="pb-1">{action}</div> : null}
    </div>
  )
}
