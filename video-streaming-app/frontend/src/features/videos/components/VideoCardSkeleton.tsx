export function VideoCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-video w-full rounded-xl bg-[#e7e7e7]" />
      <div className="mt-3 flex gap-3">
        <div className="h-9 w-9 rounded-full bg-[#e7e7e7] flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-full rounded bg-[#e7e7e7]" />
          <div className="h-4 w-2/3 rounded bg-[#e7e7e7]" />
          <div className="h-3 w-1/2 rounded bg-[#ececec]" />
        </div>
      </div>
    </div>
  )
}

export function VideoGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  )
}
