export interface VideoOwner {
  _id: string
  fullName: string
  username: string
  avatar: { url: string; public_id?: string }
}

export interface VideoAsset {
  url: string
  publicId: string
}

export interface Video {
  _id: string
  title: string
  description: string
  thumbnail: VideoAsset
  videoFile: VideoAsset
  duration: number
  views: number
  isPublished?: boolean
  owner?: string | VideoOwner
  createdAt: string
  updatedAt?: string
}

export interface HomeVideosData {
  videos: Video[]
  hasMore: boolean
  nextCursor: string | null
}

export interface ChannelVideosData {
  videos: Video[]
  nextCursor: string | null
  hasMoreVideos: boolean
}

export interface VideoDetailData {
  video: Video
  watchHistory: unknown
}

export interface UploadVideoPayload {
  title: string
  description: string
  thumbnail: File
  video: File
}
