import { useParams } from 'react-router-dom'
import { useChannelProfile } from '../hooks/useUsers'
import { PageLoader } from '@/components/ui/Spinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { Avatar } from '@/components/ui/Avatar'
import { formatCount } from '@/utils/format'
import { Button } from '@/components/ui/Button'
import { useToggleSubscription } from '@/features/subscriptions/hooks/useSubscriptions'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getApiErrorMessage } from '@/lib/axios'

export function ChannelPage() {
  const { username } = useParams<{ username: string }>()
  const { data, isLoading, isError, error, refetch } = useChannelProfile(username)
  const { isAuthenticated, user } = useAuth()
  const toggleSub = useToggleSubscription()
  const qc = useQueryClient()
  const [actionError, setActionError] = useState<string | null>(null)

  if (isLoading) return <PageLoader message="Loading channel..." />
  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : 'Channel not found.'} onRetry={() => refetch()} />
  }

  const profile = data.userChannelProfile
  const isOwnChannel = !!user?.username && user.username === profile.username

  const handleSubscribe = async () => {
    if (!profile._id) return
    setActionError(null)
    try {
      await toggleSub.mutateAsync(profile._id)
      qc.invalidateQueries({ queryKey: ['channelProfile', username] })
    } catch (e) {
      setActionError(getApiErrorMessage(e, 'Could not update subscription.'))
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
        <div className="h-36 sm:h-52 bg-[#e9e9e9]">
          {profile.coverImage?.url ? (
            <img src={profile.coverImage.url} alt="Cover" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-[#f0f0f0] to-[#e2e2e2]" />
          )}
        </div>
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-full border-4 border-white bg-white">
                <Avatar src={profile.avatar?.url} name={profile.fullName} size={88} />
              </div>
              <div className="pb-1 min-w-0">
                <h1 className="text-2xl font-semibold text-[var(--text)] truncate">{profile.fullName}</h1>
                <p className="text-sm text-[var(--text-muted)]">{profile.username}</p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {formatCount(profile.subscibersCount ?? 0)} subscribers <span className="mx-1">·</span> {formatCount(profile.subscibedCount ?? 0)} subscribed
                </p>
              </div>
            </div>
            <div className="sm:pb-2 flex flex-col items-start gap-2">
              {isAuthenticated && !isOwnChannel && profile._id && (
                <Button
                  variant={profile.isSubscribed ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleSubscribe}
                  disabled={toggleSub.isPending}
                >
                  {toggleSub.isPending ? 'Please wait...' : profile.isSubscribed ? 'Subscribed' : 'Subscribe'}
                </Button>
              )}
              {!isAuthenticated && (
                <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-sm text-[var(--text-muted)]">
                  Sign in to subscribe
                </span>
              )}
              {actionError && <p className="text-xs text-[var(--danger)]">{actionError}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[var(--border)] bg-white p-5">
        <h2 className="text-base font-semibold text-[var(--text)]">Videos</h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          This channel profile is loaded from the backend. A public channel video list by channel ID is available, but the profile endpoint does not expose a direct browse UI here beyond the home feed. Use Home to discover videos.
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--border)] bg-white p-5">
        <h2 className="text-base font-semibold text-[var(--text)]">About</h2>
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-[var(--text-muted)]">Full name</dt>
            <dd className="mt-0.5 text-[var(--text)]">{profile.fullName}</dd>
          </div>
          <div>
            <dt className="text-[var(--text-muted)]">Username</dt>
            <dd className="mt-0.5 text-[var(--text)]">{profile.username}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
