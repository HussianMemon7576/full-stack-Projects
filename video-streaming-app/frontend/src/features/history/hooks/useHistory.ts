import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as historyApi from '../api/historyApi'

export const historyKeys = {
  all: ['watch-history'] as const,
}

export function useWatchHistory() {
  return useQuery({
    queryKey: historyKeys.all,
    queryFn: historyApi.getWatchHistory,
  })
}

export function useClearWatchHistory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: historyApi.clearWatchHistory,
    onSuccess: () => qc.invalidateQueries({ queryKey: historyKeys.all }),
  })
}

export function useDeleteWatchHistoryItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (videoId: string) => historyApi.deleteWatchHistoryItem(videoId),
    onSuccess: () => qc.invalidateQueries({ queryKey: historyKeys.all }),
  })
}
