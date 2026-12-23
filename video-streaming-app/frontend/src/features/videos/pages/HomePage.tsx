import { useEffect, useRef } from 'react'
import { useHomeVideos } from '../hooks/useVideos'
import { VideoCard } from '../components/VideoCard'
import { VideoGridSkeleton } from '../components/VideoCardSkeleton'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { PlaySquare } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function HomePage() {
  const { isAuthenticated, isInitializing } = useAuth()
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useHomeVideos(!isInitializing && isAuthenticated)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!hasNextPage || !sentinelRef.current) return
    const el = sentinelRef.current
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage()
      }
    }, { rootMargin: '400px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  if (isInitializing) return <VideoGridSkeleton />

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--text)]">
            <PlaySquare size={26} />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">Watch videos on Stream</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-[var(--text-muted)]">
            Sign in to browse published videos from the backend, upload your own, and manage playlists and tweets.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link to="/login"><Button>Sign in</Button></Link>
            <Link to="/register"><Button variant="secondary">Create account</Button></Link>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) return <VideoGridSkeleton />

  if (isError) {
    return <ErrorState message={error instanceof Error ? error.message : 'Failed to load videos.'} onRetry={() => refetch()} />
  }

  const videos = data?.pages.flatMap((p) => p.videos) ?? []

  if (videos.length === 0) {
    return <EmptyState icon={<PlaySquare size={40} />} title="No videos yet" description="Published videos from the backend will appear here." />
  }

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">Home</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Latest published videos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>

      <div ref={sentinelRef} className="h-10" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      )}
      {!hasNextPage && videos.length > 0 && (
        <p className="py-8 text-center text-sm text-[var(--text-muted)]">You&apos;re all caught up.</p>
      )}
    </div>
  )
}
