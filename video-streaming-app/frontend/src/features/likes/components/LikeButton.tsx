import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { useLikeStatus, useToggleLike } from '../hooks/useLikes'
import type { LikeTargetType, LikeType } from '../api/likesApi'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cn } from '@/utils/cn'
import { getApiErrorMessage } from '@/lib/axios'
import { formatCount } from '@/utils/format'
import { useState } from 'react'

interface Props {
  targetId: string
  targetType: LikeTargetType
}

export function LikeButton({ targetId, targetType }: Props) {
  const { isAuthenticated } = useAuth()
  const status = useLikeStatus(targetType, targetId, isAuthenticated)
  const toggle = useToggleLike(targetType, targetId)
  const [message, setMessage] = useState<string | null>(null)

  const reaction = status.data?.userLike?.type ?? null
  const likes = status.data?.likes ?? 0
  const dislikes = status.data?.dislikes ?? 0

  const handle = async (type: LikeType) => {
    setMessage(null)
    if (!isAuthenticated) {
      setMessage('Sign in to react.')
      return
    }
    try {
      await toggle.mutateAsync({ targetId, targetType, type })
    } catch (err) {
      setMessage(getApiErrorMessage(err, 'Could not update reaction.'))
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => handle('like')}
          disabled={toggle.isPending}
          className={cn(
            'inline-flex items-center gap-2 px-4 h-10 text-sm font-medium hover:bg-[var(--surface-muted)] disabled:opacity-60',
            reaction === 'like' ? 'text-[var(--text)] bg-[var(--surface-muted)]' : 'text-[#444]',
          )}
          aria-label="Like"
          aria-pressed={reaction === 'like'}
        >
          <ThumbsUp size={16} className={reaction === 'like' ? 'fill-current' : ''} />
          <span>{isAuthenticated ? formatCount(likes) : 'Like'}</span>
        </button>
        <div className="h-6 w-px bg-[var(--border)]" />
        <button
          type="button"
          onClick={() => handle('dislike')}
          disabled={toggle.isPending}
          className={cn(
            'inline-flex items-center gap-2 px-4 h-10 text-sm font-medium hover:bg-[var(--surface-muted)] disabled:opacity-60',
            reaction === 'dislike' ? 'text-[var(--text)] bg-[var(--surface-muted)]' : 'text-[#444]',
          )}
          aria-label="Dislike"
          aria-pressed={reaction === 'dislike'}
        >
          <ThumbsDown size={16} className={reaction === 'dislike' ? 'fill-current' : ''} />
          {isAuthenticated && <span>{formatCount(dislikes)}</span>}
        </button>
      </div>
      {!isAuthenticated && <p className="text-xs text-[var(--text-muted)]">Sign in to see and manage your reaction.</p>}
      {message && <p className="text-xs text-[var(--danger)]">{message}</p>}
    </div>
  )
}
