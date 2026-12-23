import { useState } from 'react'
import { useComments, useCreateComment, useDeleteComment } from '../hooks/useComments'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { timeAgo } from '@/utils/format'
import { getApiErrorMessage } from '@/lib/axios'

interface Props {
  targetId: string
  targetType: 'Video' | 'Tweet'
}

export function CommentsSection({ targetId, targetType }: Props) {
  const { isAuthenticated, user } = useAuth()
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useComments(targetType, targetId)
  const create = useCreateComment(targetType, targetId)
  const remove = useDeleteComment(targetType, targetId)
  const [content, setContent] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const comments = data?.pages.flatMap((p) => p.comments) ?? []

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return
    setFormError(null)
    try {
      await create.mutateAsync(trimmed)
      setContent('')
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not post comment.'))
    }
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Delete this comment?')) return
    try {
      await remove.mutateAsync(id)
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not delete comment.'))
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-[var(--border)] bg-white p-5">
      <h2 className="text-base font-semibold text-[var(--text)]">Comments</h2>

      <div className="mt-4">
        {isAuthenticated ? (
          <form onSubmit={onSubmit} className="flex gap-3">
            <div className="mt-1 hidden sm:block">
              <Avatar src={user?.avatar?.url} name={user?.fullName || 'You'} size={36} />
            </div>
            <div className="flex-1">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Add a comment..."
                rows={2}
                maxLength={1000}
                className="w-full resize-y rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--text)] placeholder:text-[#8a8a8a] focus:outline-none focus:ring-2 focus:ring-[#d6d6d6]"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--text-muted)]">{content.trim().length}/1000</p>
                <Button type="submit" size="sm" disabled={create.isPending || content.trim().length === 0}>
                  {create.isPending ? 'Posting...' : 'Comment'}
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">Sign in to add a comment.</p>
        )}
        {formError && <p className="mt-2 text-sm text-[var(--danger)]" role="alert">{formError}</p>}
      </div>

      <div className="mt-5 space-y-4">
        {isLoading && <p className="text-sm text-[var(--text-muted)]">Loading comments...</p>}
        {isError && <p className="text-sm text-[var(--danger)]">{error instanceof Error ? error.message : 'Failed to load comments.'}</p>}
        {!isLoading && !isError && comments.length === 0 && (
          <p className="text-sm text-[var(--text-muted)]">No comments yet.</p>
        )}
        {comments.map((comment) => {
          const isOwner = !!user?.username && user.username === comment.user?.username
          return (
            <div key={comment._id} className="flex gap-3">
              <Avatar src={comment.user?.avatar?.url} name={comment.user?.fullName || 'User'} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm font-medium text-[var(--text)]">{comment.user?.fullName ?? 'User'}</span>
                  <span className="text-xs text-[var(--text-muted)]">{comment.user?.username ? `@${comment.user.username}` : ''}</span>
                  <span className="text-xs text-[var(--text-muted)]">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#303030]">{comment.content}</p>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => onDelete(comment._id)}
                    disabled={remove.isPending}
                    className="mt-1 text-xs text-[var(--text-muted)] hover:text-[var(--danger)] disabled:opacity-60"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {hasNextPage && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? 'Loading...' : 'Show more comments'}
          </Button>
        </div>
      )}
    </div>
  )
}
