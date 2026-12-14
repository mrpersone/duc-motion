import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { fieldClassName, fieldErrorClassName } from './fieldStyles'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  hint?: string
  error?: string
}

export function Textarea({ label, hint, error, id, className, ...props }: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const describedBy = error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={textareaId} className="block text-sm font-medium text-mist-300">
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldClassName, 'resize-y', error && fieldErrorClassName, className)}
        {...props}
      />
      {error ? (
        <p id={`${textareaId}-error`} className="text-xs text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${textareaId}-hint`} className="text-xs text-mist-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
