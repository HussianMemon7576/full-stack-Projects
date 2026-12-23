import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCreateTweet, useDeleteTweet, useMyTweets } from '../hooks/useTweets'
import { tweetSchema, type TweetFormValues } from '../schemas/tweetSchemas'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { timeAgo } from '@/utils/format'
import { getApiErrorMessage } from '@/lib/axios'
import { MessageSquareText, Trash2 } from 'lucide-react'

export function MyTweetsPage() {
  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyTweets()
  const create = useCreateTweet()
  const del = useDeleteTweet()
  const [msg, setMsg] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TweetFormValues>({
    resolver: zodResolver(tweetSchema),
    defaultValues: { content: '' },
  })

  const onSubmit = async (values: TweetFormValues) => {
    setMsg(null)
    try {
      await create.mutateAsync(values)
      reset()
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not post tweet.'))
    }
  }

  const onDelete = async (id: string) => {
    if (!confirm('Delete this tweet?')) return
    setMsg(null)
    setBusyId(id)
    try {
      await del.mutateAsync(id)
    } catch (err) {
      setMsg(getApiErrorMessage(err, 'Could not delete tweet.'))
    } finally {
      setBusyId(null)
    }
  }

  if (isLoading) return <PageLoader message="Loading tweets..." />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : 'Failed to load tweets.'} onRetry={() => refetch()} />

  const tweets = data?.pages.flatMap((p) => p.tweets) ?? []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">My tweets</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Short updates from your account. This uses the backend&apos;s tweet endpoints (your tweets only).</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-[var(--border)] bg-white p-5 space-y-4">
        <Textarea label="New tweet" placeholder="What's happening?" error={errors.content?.message} {...register('content')} />
        {msg && <p className="text-sm text-[#b42318]">{msg}</p>}
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting || create.isPending}>Post tweet</Button>
        </div>
      </form>

      {tweets.length === 0 ? (
        <EmptyState icon={<MessageSquareText size={40} />} title="No tweets yet" description="Post your first tweet." />
      ) : (
        <div className="space-y-3">
          {tweets.map((tweet) => (
            <article key={tweet._id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--text)]">{tweet.content}</p>
                  <p className="mt-3 text-xs text-[var(--text-muted)]">{timeAgo(tweet.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(tweet._id)}
                  disabled={busyId === tweet._id}
                  className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-[#888] hover:bg-[#fef2f2] hover:text-[#b42318] disabled:opacity-60"
                  aria-label="Delete tweet"
                  title="Delete tweet"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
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
