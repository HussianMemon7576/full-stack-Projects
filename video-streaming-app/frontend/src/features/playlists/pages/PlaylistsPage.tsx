import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCreatePlaylist, useDeletePlaylist, useUserPlaylists } from '../hooks/usePlaylists'
import { playlistSchema, type PlaylistFormValues } from '../schemas/playlistSchemas'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { getApiErrorMessage } from '@/lib/axios'
import { ListVideo, Plus, Trash2 } from 'lucide-react'

export function PlaylistsPage() {
  const { userId } = useAuth()
  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useUserPlaylists(userId)
  const create = useCreatePlaylist()
  const del = useDeletePlaylist()
  const [showForm, setShowForm] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistSchema),
    defaultValues: { title: '', descripition: '' },
  })

  const playlists = data?.pages.flatMap((p) => p.playlists) ?? []

  const onCreate = async (values: PlaylistFormValues) => {
    setMsg(null)
    try {
      await create.mutateAsync(values)
      reset()
      setShowForm(false)
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not create playlist.'))
    }
  }

  const onDelete = async (id: string) => {
    if (!confirm('Delete this playlist?')) return
    setMsg(null)
    setBusyId(id)
    try {
      await del.mutateAsync(id)
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not delete playlist.'))
    } finally {
      setBusyId(null)
    }
  }

  if (!userId) return <ErrorState message="Could not determine your user ID from the access token. Please sign in again." />
  if (isLoading) return <PageLoader message="Loading playlists..." />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : 'Failed to load playlists.'} onRetry={() => refetch()} />

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">Playlists</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Create and manage your playlists.</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} className="gap-2">
          <Plus size={16} /> {showForm ? 'Close' : 'New playlist'}
        </Button>
      </div>

      {msg && <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b42318]">{msg}</div>}

      {showForm && (
        <form onSubmit={handleSubmit(onCreate)} className="rounded-2xl border border-[var(--border)] bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text)]">Create playlist</h2>
          <Input label="Title" placeholder="Playlist title" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" placeholder="What is this playlist about?" error={errors.descripition?.message} {...register('descripition')} />
          <div className="flex gap-2">
            <Button type="submit" loading={isSubmitting || create.isPending}>Create</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {playlists.length === 0 ? (
        <EmptyState icon={<ListVideo size={40} />} title="No playlists yet" description="Create a playlist to organize videos." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {playlists.map((pl) => (
            <div key={pl._id} className="rounded-2xl border border-[var(--border)] bg-white p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/playlists/${pl._id}`} className="block text-base font-semibold text-[var(--text)] hover:underline truncate">
                    {pl.title}
                  </Link>
                  <p className="mt-1 text-sm text-[var(--text-muted)] line-clamp-2">{pl.descripition || pl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(pl._id)}
                  disabled={busyId === pl._id}
                  className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-[#888] hover:bg-[#fef2f2] hover:text-[#b42318] disabled:opacity-60"
                  aria-label="Delete playlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs text-[var(--text-muted)]">Playlist</span>
                <Link to={`/playlists/${pl._id}`} className="text-sm font-medium text-[var(--text)] underline underline-offset-2">Open</Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>Load more</Button>
        </div>
      )}
    </div>
  )
}
