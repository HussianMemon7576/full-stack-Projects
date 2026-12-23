import { Link } from 'react-router-dom'
import { formatCount, formatDuration, timeAgo } from '@/utils/format'
import { Avatar } from '@/components/ui/Avatar'
import type { Video, VideoOwner } from '../types'

function getOwner(owner: Video['owner']): VideoOwner | null {
  if (!owner || typeof owner === 'string') return null
  return owner
}

export function VideoCard({ video }: { video: Video }) {
  const owner = getOwner(video.owner)
  return (
    <article className="group">
      <Link to={`/watch/${video._id}`} className="block">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-[#e9e9e9] border border-[var(--border)]">
          <img
            src={video.thumbnail?.url}
            alt={video.title}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
            loading="lazy"
          />
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
            {formatDuration(video.duration)}
          </span>
        </div>
      </Link>
      <div className="mt-3 flex gap-3">
        {owner ? (
          <Link to={`/channel/${owner.username}`} className="flex-shrink-0">
            <Avatar src={owner.avatar?.url} name={owner.fullName} size={36} />
          </Link>
        ) : (
          <div className="h-9 w-9 flex-shrink-0 rounded-full bg-[#ddd]" />
        )}
        <div className="min-w-0">
          <Link to={`/watch/${video._id}`} className="block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[var(--text)]">{video.title}</h3>
          </Link>
          {owner ? (
            <Link to={`/channel/${owner.username}`} className="mt-1 block text-sm text-[var(--text-muted)] hover:text-[var(--text)]">
              {owner.fullName}
            </Link>
          ) : (
            <p className="mt-1 text-sm text-[var(--text-muted)]">Unknown channel</p>
          )}
          <p className="text-sm text-[var(--text-muted)]">
            {formatCount(video.views)} views <span className="mx-1">·</span> {timeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </article>
  )
}
