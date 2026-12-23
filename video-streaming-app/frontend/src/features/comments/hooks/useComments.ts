import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as commentApi from '../api/commentApi'

export const commentKeys = {
  all: ['comments'] as const,
  list: (targetType: string, targetId: string) => [...commentKeys.all, 'list', targetType, targetId] as const,
}

export function useComments(targetType: 'Video' | 'Tweet', targetId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: commentKeys.list(targetType, targetId),
    queryFn: ({ pageParam }) => commentApi.getComments(targetType, targetId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined),
    enabled: enabled && !!targetId,
  })
}

export function useCreateComment(targetType: 'Video' | 'Tweet', targetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => commentApi.createComment({ content, targetId, targetType }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentKeys.list(targetType, targetId) })
    },
  })
}

export function useDeleteComment(targetType: 'Video' | 'Tweet', targetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: string) => commentApi.deleteComment(commentId, targetType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentKeys.list(targetType, targetId) })
    },
  })
}
