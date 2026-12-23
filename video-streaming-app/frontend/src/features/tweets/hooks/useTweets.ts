import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as tweetApi from '../api/tweetApi'

export const tweetKeys = {
  all: ['tweets'] as const,
  mine: () => [...tweetKeys.all, 'mine'] as const,
}

export function useMyTweets() {
  return useInfiniteQuery({
    queryKey: tweetKeys.mine(),
    queryFn: ({ pageParam }) => tweetApi.getMyTweets(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
  })
}

export function useCreateTweet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: tweetApi.createTweet,
    onSuccess: () => qc.invalidateQueries({ queryKey: tweetKeys.mine() }),
  })
}

export function useDeleteTweet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (tweetId: string) => tweetApi.deleteTweet(tweetId),
    onSuccess: () => qc.invalidateQueries({ queryKey: tweetKeys.mine() }),
  })
}
