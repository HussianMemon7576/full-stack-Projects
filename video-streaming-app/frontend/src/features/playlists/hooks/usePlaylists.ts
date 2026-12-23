import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as playlistApi from '../api/playlistApi'

export const playlistKeys = {
  all: ['playlists'] as const,
  list: (userId: string) => [...playlistKeys.all, 'list', userId] as const,
  detail: (id: string) => [...playlistKeys.all, 'detail', id] as const,
}

export function useUserPlaylists(userId: string | null | undefined) {
  return useInfiniteQuery({
    queryKey: playlistKeys.list(userId ?? ''),
    queryFn: ({ pageParam }) => playlistApi.getUserPlaylists(userId as string, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
    enabled: !!userId,
  })
}

export function usePlaylistDetail(playlistId: string | undefined) {
  return useQuery({
    queryKey: playlistKeys.detail(playlistId ?? ''),
    queryFn: () => playlistApi.getPlaylistDetails(playlistId as string),
    enabled: !!playlistId,
  })
}

export function useCreatePlaylist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: playlistApi.createPlaylist,
    onSuccess: () => qc.invalidateQueries({ queryKey: playlistKeys.all }),
  })
}

export function useUpdatePlaylist(playlistId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: { title?: string; descripition?: string }) => playlistApi.updatePlaylist(playlistId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: playlistKeys.detail(playlistId) })
      qc.invalidateQueries({ queryKey: playlistKeys.all })
    },
  })
}

export function useDeletePlaylist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (playlistId: string) => playlistApi.deletePlaylist(playlistId),
    onSuccess: () => qc.invalidateQueries({ queryKey: playlistKeys.all }),
  })
}

export function useAddVideoToPlaylist(playlistId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (videoId: string) => playlistApi.addVideoToPlaylist(playlistId, videoId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: playlistKeys.detail(playlistId) })
      qc.invalidateQueries({ queryKey: playlistKeys.all })
    },
  })
}

export function useRemoveVideoFromPlaylist(playlistId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (videoId: string) => playlistApi.removeVideoFromPlaylist(playlistId, videoId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: playlistKeys.detail(playlistId) })
      qc.invalidateQueries({ queryKey: playlistKeys.all })
    },
  })
}
