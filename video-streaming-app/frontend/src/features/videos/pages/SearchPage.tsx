import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSearchVideos } from '../hooks/useVideos'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCount, formatDuration, timeAgo } from '@/utils/format'
import { Avatar } from '@/components/ui/Avatar'
import { Search } from 'lucide-react'

function useDebouncedValue(value: string, delay = 350) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const qParam = params.get('q') ?? ''
  const [input, setInput] = useState(qParam)
  const [prevQParam, setPrevQParam] = useState(qParam)
  const debounced = useDebouncedValue(input, 350)

  if (prevQParam !== qParam) {
    setPrevQParam(qParam)
    setInput(qParam)
  }

  useEffect(() => {
    const trimmed = debounced.trim()
    if (trimmed && trimmed !== qParam) {
      setParams({ q: trimmed }, { replace: true })
    }
  }, [debounced, qParam, setParams])

  const query = qParam.trim()
  const { data, isLoading, isError, error, refetch } = useSearchVideos(query)

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--text)]">Search</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Find videos and channels.</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center rounded-xl border border-[var(--border)] bg-white px-3 focus-within:ring-2 focus-within:ring-[#d6d6d6]">
          <Search size={18} className="text-[var(--text-muted)]" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search by video title, description, or channel name"
            className="h-11 w-full bg-transparent px-3 text-sm outline-none"
            aria-label="Search"
          />
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Results update automatically as you type.</p>
      </div>

      {!query && <EmptyState icon={<Search size={40} />} title="Search for something" description="Try a video title, description keyword, or channel name." />}

      {query && isLoading && <PageLoader message="Searching..." />}
      {query && isError && <ErrorState message={error instanceof Error ? error.message : 'Search failed.'} onRetry={() => refetch()} />}

      {query && !isLoading && !isError && data && (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-base font-semibold text-[var(--text)]">Channels</h2>
            {data.channels.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No matching channels.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {data.channels.map((ch) => (
                  <Link key={ch._id} to={'/channel/' + ch.username} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white p-4 hover:bg-[#fcfcfc]">
                    <Avatar src={ch.avatar?.url} name={ch.fullName} size={44} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text)] truncate">{ch.fullName}</p>
                      <p className="text-sm text-[var(--text-muted)] truncate">@{ch.username}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold text-[var(--text)]">Videos</h2>
            {data.videos.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No matching videos.</p>
            ) : (
              <div className="space-y-4">
                {data.videos.map((video) => {
                  const owner = typeof video.owner === 'object' && video.owner ? video.owner : null
                  return (
                    <Link key={video._id} to={'/watch/' + video._id} className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-white p-4 hover:bg-[#fcfcfc] sm:flex-row">
                      <div className="relative aspect-video w-full sm:w-64 flex-shrink-0 overflow-hidden rounded-lg bg-[#e9e9e9]">
                        <img src={video.thumbnail?.url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
                        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">{formatDuration(video.duration)}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-[var(--text)] line-clamp-2">{video.title}</h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">{owner?.fullName ?? 'Unknown channel'} · {formatCount(video.views)} views · {timeAgo(video.createdAt)}</p>
                        <p className="mt-2 text-sm text-[#444] line-clamp-2">{video.description}</p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
