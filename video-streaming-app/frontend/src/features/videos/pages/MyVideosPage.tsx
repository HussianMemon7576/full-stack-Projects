import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useChannelVideos, useDeleteVideo } from '../hooks/useVideos'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { formatCount, formatDuration, timeAgo } from '@/utils/format'
import { Trash2, Upload, PlaySquare } from 'lucide-react'
import { useState } from 'react'
import { getApiErrorMessage } from '@/lib/axios'

export function MyVideosPage() {
  const { userId } = useAuth()
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useChannelVideos(userId ?? undefined)
  const del = useDeleteVideo()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const videos = data?.pages.flatMap((p) => p.videos) ?? []

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this video? This action cannot be undone.')) return
    setMsg(null)
    setBusyId(id)
    try {
      await del.mutateAsync(id)
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not delete video.'))
    } finally {
      setBusyId(null)
    }
  }

  if (!userId) {
    return <ErrorState message="Could not determine your user ID from the access token. Please sign in again." />
  }
  if (isLoading) return <PageLoader message="Loading your videos..." />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : 'Failed to load videos.'} onRetry={() => refetch()} />

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">Your videos</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Videos uploaded by your account.</p>
        </div>
        <Link to="/upload"><Button className="gap-2"><Upload size={16} />Upload video</Button></Link>
      </div>

      {msg && <div className="mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b42318]">{msg}</div>}

      {videos.length === 0 ? (
        <EmptyState icon={<PlaySquare size={40} />} title="No videos uploaded" description="Upload your first video to see it here." action={{ label: 'Upload video', onClick: () => navigate('/upload') }} />
      ) : (
        <div className="space-y-4">
          {videos.map((video) => (
            <div key={video._id} className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-white p-4 sm:flex-row">
              <Link to={`/watch/${video._id}`} className="relative aspect-video w-full sm:w-64 flex-shrink-0 overflow-hidden rounded-lg bg-[#e9e9e9]">
                <img src={video.thumbnail?.url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">{formatDuration(video.duration)}</span>
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/watch/${video._id}`} className="block text-base font-semibold text-[var(--text)] hover:underline">{video.title}</Link>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{formatCount(video.views)} views · {timeAgo(video.createdAt)}</p>
                <p className="mt-2 text-sm text-[#444] line-clamp-2">{video.description}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/watch/${video._id}`}><Button variant="secondary" size="sm">View</Button></Link>
                  <Button variant="ghost" size="sm" className="text-[#b42318] hover:bg-[#fef2f2]" loading={busyId === video._id} onClick={() => handleDelete(video._id)}>
                    <Trash2 size={15} /> Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {hasNextPage && (
            <div className="flex justify-center pt-2">
              <Button variant="secondary" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>Load more</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
