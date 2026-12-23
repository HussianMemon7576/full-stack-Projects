import { Link } from 'react-router-dom'
import { useWatchHistory, useClearWatchHistory, useDeleteWatchHistoryItem } from '../hooks/useHistory'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCount, formatDuration, timeAgo } from '@/utils/format'
import { History, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { getApiErrorMessage } from '@/lib/axios'
import { useState } from 'react'

export function HistoryPage() {
  const { data, isLoading, isError, error, refetch } = useWatchHistory()
  const clear = useClearWatchHistory()
  const remove = useDeleteWatchHistoryItem()
  const [actionError, setActionError] = useState<string | null>(null)

  if (isLoading) return <PageLoader message="Loading watch history..." />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : 'Failed to load history.'} onRetry={() => refetch()} />

  const items = data?.watchHistory ?? []

  const onClear = async () => {
    if (!window.confirm('Clear all watch history?')) return
    setActionError(null)
    try { await clear.mutateAsync() } catch (e) { setActionError(getApiErrorMessage(e, 'Could not clear history.')) }
  }

  const onDelete = async (videoId: string) => {
    setActionError(null)
    try { await remove.mutateAsync(videoId) } catch (e) { setActionError(getApiErrorMessage(e, 'Could not remove this item.')) }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">Watch history</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Videos you watched, recorded by the backend.</p>
        </div>
        {items.length > 0 && (
          <Button variant="secondary" size="sm" onClick={onClear} disabled={clear.isPending}>
            {clear.isPending ? 'Clearing...' : 'Clear history'}
          </Button>
        )}
      </div>

      {actionError && <p className="mb-4 text-sm text-[var(--danger)]" role="alert">{actionError}</p>}

      {items.length === 0 ? (
        <EmptyState icon={<History size={40} />} title="No watch history" description="Videos you open will appear here." />
      ) : (
        <div className="space-y-4">
          {items.map((video, index) => {
            const owner = typeof video.owner === 'object' && video.owner ? video.owner : null
            const key = `${video._id}-${(video as { watchedAt?: string }).watchedAt ?? index}`
            return (
              <div key={key} className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-white p-4 sm:flex-row">
                <Link to={`/watch/${video._id}`} className="relative aspect-video w-full sm:w-64 flex-shrink-0 overflow-hidden rounded-lg bg-[#e9e9e9]">
                  <img src={video.thumbnail?.url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">{formatDuration(video.duration)}</span>
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/watch/${video._id}`} className="min-w-0">
                      <h2 className="text-base font-semibold text-[var(--text)] line-clamp-2 hover:underline">{video.title}</h2>
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(video._id)}
                      disabled={remove.isPending}
                      className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--danger)] disabled:opacity-60"
                      aria-label="Remove from history"
                      title="Remove from history"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {owner?.fullName ?? 'Unknown channel'} · {formatCount(video.views)} views
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    Watched {timeAgo((video as { watchedAt?: string }).watchedAt || video.createdAt)}
                  </p>
                  <p className="mt-2 text-sm text-[#444] line-clamp-2">{video.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
