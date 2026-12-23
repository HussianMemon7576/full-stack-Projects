export interface ChannelProfile {
  _id?: string
  fullName: string
  username: string
  email: string
  avatar: { url: string; public_id: string }
  coverImage?: { url: string; public_id?: string }
  subscibersCount?: number
  subscibedCount?: number
  isSubscribed?: boolean
}

export interface ChannelProfileData {
  userChannelProfile: ChannelProfile
}
