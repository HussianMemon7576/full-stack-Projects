import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea(
  { label, error, className, id, ...props },
  ref,
) {
  const inputId = id || props.name
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">{label}</span>}
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[var(--text)] placeholder:text-[#999] outline-none transition-colors focus:border-[#999] focus:ring-2 focus:ring-black/5 min-h-[100px] resize-y',
          error ? 'border-[#d92d20]' : 'border-[var(--border)]',
          className,
        )}
        {...props}
      />
      {error && <span className="mt-1.5 block text-xs text-[#d92d20]">{error}</span>}
    </label>
  )
})
