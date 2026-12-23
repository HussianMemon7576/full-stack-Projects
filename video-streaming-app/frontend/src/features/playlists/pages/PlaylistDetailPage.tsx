import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAddVideoToPlaylist, useDeletePlaylist, usePlaylistDetail, useRemoveVideoFromPlaylist, useUpdatePlaylist } from '../hooks/usePlaylists'
import { playlistUpdateSchema, type PlaylistUpdateFormValues } from '../schemas/playlistSchemas'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { getApiErrorMessage } from '@/lib/axios'
import { formatDuration } from '@/utils/format'
import { ListVideo, Trash2 } from 'lucide-react'

export function PlaylistDetailPage() {
  const { playlistId } = useParams<{ playlistId: string }>()
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = usePlaylistDetail(playlistId)
  const update = useUpdatePlaylist(playlistId ?? '')
  const delPlaylist = useDeletePlaylist()
  const addVideo = useAddVideoToPlaylist(playlistId ?? '')
  const removeVideo = useRemoveVideoFromPlaylist(playlistId ?? '')
  const [msg, setMsg] = useState<string | null>(null)
  const [addMsg, setAddMsg] = useState<string | null>(null)
  const [busyVideoId, setBusyVideoId] = useState<string | null>(null)
  const [videoIdInput, setVideoIdInput] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<PlaylistUpdateFormValues>({
    resolver: zodResolver(playlistUpdateSchema),
    defaultValues: { title: '', descripition: '' },
  })

  if (isLoading) return <PageLoader message="Loading playlist..." />
  if (isError || !data) return <ErrorState message={error instanceof Error ? error.message : 'Playlist not found.'} onRetry={() => refetch()} />

  const onUpdate = async (values: PlaylistUpdateFormValues) => {
    setMsg(null)
    const payload: { title?: string; descripition?: string } = {}
    if (values.title && values.title.trim()) payload.title = values.title.trim()
    if (values.descripition && values.descripition.trim()) payload.descripition = values.descripition.trim()
    try {
      await update.mutateAsync(payload)
      reset({ title: '', descripition: '' })
      setMsg('Playlist updated.')
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not update playlist.'))
    }
  }

  const onDeletePlaylist = async () => {
    if (!playlistId) return
    if (!confirm('Delete this playlist?')) return
    try {
      await delPlaylist.mutateAsync(playlistId)
      navigate('/playlists')
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not delete playlist.'))
    }
  }

  const onAddVideo = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddMsg(null)
    const id = videoIdInput.trim()
    if (!id) { setAddMsg('Enter a video ID.'); return }
    try {
      await addVideo.mutateAsync(id)
      setVideoIdInput('')
      setAddMsg('Video added to playlist.')
    } catch (err) {
      setAddMsg(getApiErrorMessage(err, 'Could not add video.'))
    }
  }

  const onRemoveVideo = async (videoId: string) => {
    setAddMsg(null)
    setBusyVideoId(videoId)
    try {
      await removeVideo.mutateAsync(videoId)
    } catch (err) {
      setAddMsg(getApiErrorMessage(err, 'Could not remove video.'))
    } finally {
      setBusyVideoId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-[var(--text-muted)]">Playlist</p>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--text)]">{data.title}</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{data.descripition || data.description}</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Owner: {data.owner?.fullName ?? 'Unknown'}</p>
        </div>
        <Button variant="ghost" className="text-[#b42318] hover:bg-[#fef2f2]" onClick={onDeletePlaylist} loading={delPlaylist.isPending}>
          <Trash2 size={16} /> Delete playlist
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-[var(--border)] bg-white p-5">
          <h2 className="text-base font-semibold text-[var(--text)]">Videos</h2>
          {data.videos?.length ? (
            <div className="mt-4 space-y-3">
              {data.videos.map((video) => (
                <div key={video._id} className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-3 sm:flex-row sm:items-center">
                  <Link to={`/watch/${video._id}`} className="relative aspect-video w-full sm:w-44 flex-shrink-0 overflow-hidden rounded-lg bg-[#e9e9e9]">
                    {video.thumbnail?.url ? (
                      <img src={video.thumbnail.url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
                    ) : null}
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white">{formatDuration(video.duration)}</span>
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/watch/${video._id}`} className="block text-sm font-semibold text-[var(--text)] hover:underline line-clamp-2">{video.title}</Link>
                    {video.description && <p className="mt-1 text-sm text-[var(--text-muted)] line-clamp-2">{video.description}</p>}
                  </div>
                  <Button variant="ghost" size="sm" className="text-[#b42318] hover:bg-[#fef2f2]" loading={busyVideoId === video._id} onClick={() => onRemoveVideo(video._id)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState icon={<ListVideo size={36} />} title="No videos in this playlist" description="Add a video using its ID from a video page URL." />
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-[var(--border)] bg-white p-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Add video</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Paste a video ID (from the watch page URL).</p>
            <form onSubmit={onAddVideo} className="mt-4 space-y-3">
              <Input label="Video ID" placeholder="e.g. 664f..." value={videoIdInput} onChange={(e) => setVideoIdInput(e.target.value)} />
              {addMsg && <p className="text-sm text-[var(--text-muted)]">{addMsg}</p>}
              <Button type="submit" loading={addVideo.isPending}>Add video</Button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-white p-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Update playlist</h2>
            <form onSubmit={handleSubmit(onUpdate)} className="mt-4 space-y-3">
              <Input label="New title (optional)" placeholder={data.title} error={errors.title?.message} {...register('title')} />
              <Textarea label="New description (optional)" placeholder={data.descripition || data.description} error={errors.descripition?.message} {...register('descripition')} />
              {msg && <p className="text-sm text-[var(--text-muted)]">{msg}</p>}
              <Button type="submit" variant="secondary" loading={isSubmitting || update.isPending}>Save changes</Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
