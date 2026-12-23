import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { Tweet, TweetsListData } from '../types'

export async function getMyTweets(cursor?: string): Promise<TweetsListData> {
  const res = await api.get<ApiResponse<TweetsListData>>('/tweet/get-all-tweets', {
    params: cursor ? { cursor } : undefined,
  })
  return res.data.data
}

export async function createTweet(payload: { content: string }): Promise<Tweet> {
  const res = await api.post<ApiResponse<{ data: Tweet }>>('/tweet/create-tweet', payload)
  return res.data.data.data
}

export async function deleteTweet(tweetId: string): Promise<void> {
  await api.delete('/tweet/delete-tweet', { data: { tweetId } })
}
