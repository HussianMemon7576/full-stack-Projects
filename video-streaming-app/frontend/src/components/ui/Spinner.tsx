import { cn } from '@/utils/cn'

export function Spinner({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-10 w-10 border-[3px]' }
  return (
    <span
      className={cn('inline-block animate-spin rounded-full border-[var(--border)] border-t-[var(--text)]', sizes[size], className)}
      aria-label="Loading"
    />
  )
}

export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
      <Spinner size="lg" />
      <p className="text-sm">{message}</p>
    </div>
  )
}
