import { useParams, Link } from "react-router-dom"
import { useVideo, useRelatedVideos } from "../hooks/useVideos"
import { PageLoader } from "@/components/ui/Spinner"
import { ErrorState } from "@/components/ui/ErrorState"
import { formatCount, timeAgo, formatDuration } from "@/utils/format"
import { Avatar } from "@/components/ui/Avatar"
import { LikeButton } from "@/features/likes/components/LikeButton"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { CommentsSection } from "@/features/comments/components/CommentsSection"
import { Button } from "@/components/ui/Button"
import { useChannelProfile } from "@/features/users/hooks/useUsers"
import { useToggleSubscription } from "@/features/subscriptions/hooks/useSubscriptions"
import { useQueryClient } from "@tanstack/react-query"
import { getApiErrorMessage } from "@/lib/axios"
import { useState } from "react"

export function WatchPage() {
  const { videoId } = useParams<{ videoId: string }>()
  const { data, isLoading, isError, error, refetch } = useVideo(videoId)
  const { isAuthenticated, user } = useAuth()
  const { video } = data ?? { video: undefined }
  const owner = video && typeof video.owner === "object" && video.owner ? video.owner : null
  const channelProfile = useChannelProfile(owner?.username)
  const toggleSub = useToggleSubscription()
  const qc = useQueryClient()
  const [subError, setSubError] = useState<string | null>(null)
  const related = useRelatedVideos(videoId)

  if (isLoading) return <PageLoader message="Loading video..." />
  if (isError || !data || !video) {
    return <ErrorState message={error instanceof Error ? error.message : "Video not found."} onRetry={() => refetch()} />
  }

  const profile = channelProfile.data?.userChannelProfile
  const isOwnChannel = !!user?.username && !!owner?.username && user.username === owner.username

  const handleSubscribe = async () => {
    if (!profile?._id) return
    setSubError(null)
    try {
      await toggleSub.mutateAsync(profile._id)
      await qc.invalidateQueries({ queryKey: ["channelProfile", owner?.username] })
    } catch (e) {
      setSubError(getApiErrorMessage(e, "Could not update subscription."))
    }
  }

  const relatedItems = related.data?.pages.flatMap((p) => p.videos).filter((v) => v._id !== video._id) ?? []

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="aspect-video overflow-hidden rounded-xl bg-black border border-[var(--border)]">
            <video className="h-full w-full" controls playsInline poster={video.thumbnail?.url} src={video.videoFile?.url}>
              Your browser does not support the video tag.
            </video>
          </div>

          <h1 className="mt-4 text-xl font-semibold text-[var(--text)] sm:text-2xl">{video.title}</h1>

          <div className="mt-3 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              {owner ? (
                <Link to={`/channel/${owner.username}`} className="flex-shrink-0">
                  <Avatar src={owner.avatar?.url} name={owner.fullName} size={42} />
                </Link>
              ) : (
                <div className="h-[42px] w-[42px] rounded-full bg-[#ddd]" />
              )}
              <div className="min-w-0">
                {owner ? (
                  <Link to={`/channel/${owner.username}`} className="block font-medium text-[var(--text)] hover:underline">
                    {owner.fullName}
                  </Link>
                ) : (
                  <p className="font-medium text-[var(--text)]">Unknown channel</p>
                )}
                <p className="text-xs text-[var(--text-muted)]">{owner?.username ?? ""}</p>
              </div>
              <div className="ml-2">
                {isAuthenticated && !isOwnChannel && profile?._id && (
                  <Button
                    variant={profile.isSubscribed ? "secondary" : "primary"}
                    size="sm"
                    onClick={handleSubscribe}
                    disabled={toggleSub.isPending || channelProfile.isLoading}
                  >
                    {toggleSub.isPending ? "Please wait..." : profile.isSubscribed ? "Subscribed" : "Subscribe"}
                  </Button>
                )}
                {!isAuthenticated && owner && (
                  <Link to="/login" className="text-sm text-[var(--text-muted)] underline underline-offset-2">Sign in to subscribe</Link>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <LikeButton targetId={video._id} targetType="Video" />
            </div>
          </div>
          {subError && <p className="mt-2 text-sm text-[var(--danger)]">{subError}</p>}

          <div className="mt-4 rounded-xl bg-[var(--surface-muted)] p-4">
            <p className="text-sm font-medium text-[var(--text)]">
              {formatCount(video.views)} views <span className="mx-1">·</span> {timeAgo(video.createdAt)}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#303030]">{video.description}</p>
          </div>

          <CommentsSection targetId={video._id} targetType="Video" />
        </div>

        <aside className="min-w-0">
          <div className="rounded-xl border border-[var(--border)] bg-white p-4">
            <h2 className="text-sm font-semibold text-[var(--text)]">Related videos</h2>
            <div className="mt-3 space-y-3">
              {related.isLoading && <p className="text-sm text-[var(--text-muted)]">Loading suggestions...</p>}
              {related.isError && <p className="text-sm text-[var(--danger)]">Could not load suggestions.</p>}
              {!related.isLoading && !related.isError && relatedItems.length === 0 && (
                <p className="text-sm text-[var(--text-muted)]">No related videos found.</p>
              )}
              {relatedItems.map((item) => {
                const itemOwner = typeof item.owner === "object" && item.owner ? item.owner : null
                return (
                  <Link key={item._id} to={`/watch/${item._id}`} className="flex gap-3 rounded-lg hover:bg-[var(--surface-muted)] p-1 -m-1">
                    <div className="relative aspect-video w-40 flex-shrink-0 overflow-hidden rounded-lg bg-[#e9e9e9] border border-[var(--border)]">
                      <img src={item.thumbnail?.url} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white">{formatDuration(item.duration)}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text)] line-clamp-2 leading-5">{item.title}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)] truncate">{itemOwner?.fullName ?? "Unknown channel"}</p>
                      <p className="text-xs text-[var(--text-muted)]">{formatCount(item.views)} views · {timeAgo(item.createdAt)}</p>
                    </div>
                  </Link>
                )
              })}
              {related.hasNextPage && (
                <Button variant="secondary" size="sm" className="w-full" onClick={() => related.fetchNextPage()} disabled={related.isFetchingNextPage}>
                  {related.isFetchingNextPage ? "Loading..." : "Load more"}
                </Button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
