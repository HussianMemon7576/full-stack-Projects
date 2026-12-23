import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import * as videoApi from "../api/videoApi"

export const videoKeys = {
  all: ["videos"] as const,
  home: () => [...videoKeys.all, "home"] as const,
  detail: (id: string) => [...videoKeys.all, "detail", id] as const,
  channel: (channelId: string) => [...videoKeys.all, "channel", channelId] as const,
  related: (id: string) => [...videoKeys.all, "related", id] as const,
  search: (q: string) => [...videoKeys.all, "search", q] as const,
}

export function useHomeVideos(enabled = true) {
  return useInfiniteQuery({
    queryKey: videoKeys.home(),
    queryFn: ({ pageParam }) => videoApi.getHomeVideos(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined),
    enabled,
  })
}

export function useVideo(videoId: string | undefined) {
  return useQuery({
    queryKey: videoKeys.detail(videoId ?? ""),
    queryFn: () => videoApi.getVideo(videoId as string),
    enabled: !!videoId,
  })
}

export function useChannelVideos(channelId: string | undefined) {
  return useInfiniteQuery({
    queryKey: videoKeys.channel(channelId ?? ""),
    queryFn: ({ pageParam }) => videoApi.getChannelVideos(channelId as string, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMoreVideos && lastPage.nextCursor ? lastPage.nextCursor : undefined),
    enabled: !!channelId,
  })
}

export function useUploadVideo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: { title: string; description: string; thumbnail: File; video: File; onProgress?: (p: number) => void }) =>
      videoApi.uploadVideo(payload, payload.onProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoKeys.all })
    },
  })
}

export function useDeleteVideo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (videoId: string) => videoApi.deleteVideo(videoId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: videoKeys.all })
    },
  })
}

export function useRelatedVideos(videoId: string | undefined) {
  return useInfiniteQuery({
    queryKey: videoKeys.related(videoId ?? ""),
    queryFn: ({ pageParam }) => videoApi.getRelatedVideos(videoId as string, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined),
    enabled: !!videoId,
  })
}

export function useSearchVideos(query: string) {
  return useQuery({
    queryKey: videoKeys.search(query),
    queryFn: () => videoApi.search(query),
    enabled: query.trim().length > 0,
  })
}
