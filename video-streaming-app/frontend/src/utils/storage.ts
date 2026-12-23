const USER_KEY = 'vs_user_profile'

export interface StoredUser {
  fullName: string
  username: string
  email: string
  avatar: { url: string; public_id: string }
  coverImage?: { url: string; public_id?: string }
}

export function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredUser
  } catch {
    return null
  }
}

export function setStoredUser(user: StoredUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearStoredUser(): void {
  localStorage.removeItem(USER_KEY)
}
