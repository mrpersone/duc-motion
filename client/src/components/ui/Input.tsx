import { useId, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { fieldClassName, fieldErrorClassName } from './fieldStyles'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-mist-300">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldClassName, error && fieldErrorClassName, className)}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-mist-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
