export interface Playlist {
  _id: string
  title: string
  descripition: string
  description?: string
  owner?: string | { _id?: string; fullName?: string; avatar?: { url: string } }
  videos?: Array<string | PlaylistVideo>
  createdAt?: string
  updatedAt?: string
}

export interface PlaylistVideo {
  _id: string
  title: string
  description?: string
  thumbnail?: { url: string; publicId?: string }
  videoFile?: { url: string; publicId?: string }
  duration?: number
  views?: number
  owner?: string
  createdAt?: string
}

export interface PlaylistsListData {
  playlists: Playlist[]
  nextCursor: string | null
  hasMore: boolean
}

export interface PlaylistDetailData {
  _id: string
  title: string
  descripition: string
  description?: string
  videos: PlaylistVideo[]
  owner: { fullName: string; avatar?: { url: string } }
}
