import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-[var(--text-muted)]">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-[var(--text)]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        The page you are looking for does not exist or was moved.
      </p>
      <Link to="/" className="mt-6 inline-block">
        <Button variant="secondary">Go home</Button>
      </Link>
    </div>
  )
}
