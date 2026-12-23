import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as likesApi from '../api/likesApi'
import type { LikeTargetType, ToggleLikePayload } from '../api/likesApi'

export const likeKeys = {
  all: ['likes'] as const,
  status: (targetType: LikeTargetType, targetId: string) => [...likeKeys.all, 'status', targetType, targetId] as const,
}

export function useLikeStatus(targetType: LikeTargetType, targetId: string, enabled = true) {
  return useQuery({
    queryKey: likeKeys.status(targetType, targetId),
    queryFn: () => likesApi.getLikeStatus(targetType, targetId),
    enabled: enabled && !!targetId,
  })
}

export function useToggleLike(targetType: LikeTargetType, targetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: ToggleLikePayload) => likesApi.toggleLike(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: likeKeys.status(targetType, targetId) })
    },
  })
}
