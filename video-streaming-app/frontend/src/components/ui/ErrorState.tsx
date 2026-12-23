import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function ErrorState({ message = 'Something went wrong.', onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#fef3f2] text-[#d92d20]">
        <AlertCircle size={24} />
      </div>
      <h3 className="text-base font-semibold text-[var(--text)]">Could not load content</h3>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{message}</p>
      {onRetry && (
        <Button className="mt-5" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
