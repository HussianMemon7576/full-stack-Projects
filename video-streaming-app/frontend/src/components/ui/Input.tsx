import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  rightSlot?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, error, hint, className, id, rightSlot, ...props },
  ref,
) {
  const inputId = id || props.name
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-10 w-full rounded-lg border bg-white px-3 text-sm text-[var(--text)] placeholder:text-[#999] outline-none transition-colors focus:border-[#999] focus:ring-2 focus:ring-black/5',
            error ? 'border-[#d92d20]' : 'border-[var(--border)]',
            rightSlot ? 'pr-10' : '',
            className,
          )}
          {...props}
        />
        {rightSlot && <div className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</div>}
      </div>
      {error && <span className="mt-1.5 block text-xs text-[#d92d20]">{error}</span>}
      {!error && hint && <span className="mt-1.5 block text-xs text-[var(--text-muted)]">{hint}</span>}
    </label>
  )
})
