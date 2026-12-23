export interface Tweet {
  _id: string
  content: string
  channelId: string | { _id: string; fullName: string; username: string; avatar?: { url: string } }
  createdAt: string
  updatedAt?: string
}

export interface TweetsListData {
  tweets: Tweet[]
  nextCursor: string | null
  hasMore: boolean
}
