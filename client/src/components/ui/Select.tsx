import { useId, type SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { fieldClassName, fieldErrorClassName } from './fieldStyles'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  hint?: string
  error?: string
  options: ReadonlyArray<{ value: string; label: string }>
}

export function Select({ label, hint, error, options, id, className, ...props }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const describedBy = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-sm font-medium text-mist-300">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldClassName, 'appearance-none pr-10', error && fieldErrorClassName, className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-ink-900 text-bone-100">
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={`${selectId}-error`} className="text-xs text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${selectId}-hint`} className="text-xs text-mist-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
