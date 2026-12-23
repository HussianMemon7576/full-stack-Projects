import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && <div className="mb-4 text-[#999]">{icon}</div>}
      <h3 className="text-base font-semibold text-[var(--text)]">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{description}</p>}
      {action && (
        <Button className="mt-5" onClick={action.onClick} variant="secondary">
          {action.label}
        </Button>
      )}
    </div>
  )
}
