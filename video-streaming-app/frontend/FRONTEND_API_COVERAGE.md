# Frontend API Coverage

This document maps the existing `video-streaming-app/backend` endpoints to the new React frontend (`video-streaming-app/frontend`).

## Scope / rules
- Backend code was **not modified**.
- No missing endpoints were invented and no fake data was added to production UI.
- Unsupported features are hidden from navigation/UI and documented below.

## Auth (`/api/v1/auth`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/auth/register` | POST | `features/auth/api/authApi.ts` → `register()` | `RegisterPage` | Integrated | Stores non-sensitive user profile in localStorage cache; access token kept in memory (Zustand store). |
| `/auth/login` | POST | `login()` | `LoginPage` | Integrated | Same session handling as register. |
| `/auth/logout` | POST | `logout()` | `Header` user menu | Integrated | Clears in-memory token + cached profile. |
| `/auth/refreshAcessToken` | POST | `refreshAccessToken()` + Axios interceptor | `AuthProvider/initAuth` session restore, 401 retry | Integrated | Uses httpOnly refresh cookie (`withCredentials`). Single-flight refresh queue prevents parallel refresh storms. |
| `/auth/change-password` | PATCH | `changePassword()` | `ProfilePage` | Integrated | Form validated with Zod (matches backend rules). |
| `/auth/change-avatar` | PATCH | `changeAvatar()` | `ProfilePage` | Integrated | Multipart upload (`avatar`). |
| `/auth/change-fullName` | PATCH | `changeFullName()` | `ProfilePage` | Integrated | Backend enforces 3-day cooldown; error surfaced. |
| `/auth/upload-coverImage` | POST | `uploadCoverImage()` | `ProfilePage` | Integrated | Used when no cover image exists. |
| `/auth/change-coverImage` | PATCH | `changeCoverImage()` | `ProfilePage` | Integrated | Used when cover image already exists. |
| `/auth/c/watchHistory` | GET | `features/history/api/historyApi.ts` → `getWatchHistory()` | `HistoryPage` | Integrated | Read-only list (backend has no delete-history endpoint). |
| `/auth/c/:username` | GET | `features/users/api/usersApi.ts` → `getChannelProfile()` | `ChannelPage` | Integrated | Shows profile/counts/status. |

## Videos (`/api/v1/video`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/video/home` | GET | `features/videos/api/videoApi.ts` → `getHomeVideos()` | `HomePage` | Integrated | Cursor pagination via `useInfiniteQuery` + intersection observer. |
| `/video/get-Video/:videoId` | GET | `getVideo()` | `WatchPage` | Integrated | Backend increments views and records watch history on fetch (side effect). |
| `/video/get-all-videos/:channelId` | GET | `getChannelVideos()` | `MyVideosPage` | Integrated | Used for signed-in user's own videos (user ID decoded from access-token payload). Cursor pagination supported. |
| `/video/upload-video` | POST | `uploadVideo()` | `UploadVideoPage` | Integrated | Multipart (`thumbnail`, `video`, `title`, `description`). |
| `/video/delete-video/:videoId` | DELETE | `deleteVideo()` | `MyVideosPage` | Integrated | Owner-only on backend; UI confirms before delete. |

## Likes (`/api/v1/likes`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/likes/toggle` | POST | `features/likes/api/likesApi.ts` → `toggleLike()` | `LikeButton` (Watch page) | Integrated | Backend returns only resulting `userLike` (no aggregate counts, no fetch-current-reaction endpoint). UI keeps session-local reaction state and is honest about limitation. |

## Comments (`/api/v1/comments`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/comments/create-comment` | POST | (not wired) | - | Not exposed in UI | Hidden because backend has no comment-list endpoint; showing create-only would be misleading. |
| `/comments/delete-Comment/:CommentId/:type` | DELETE | (not wired) | - | Not exposed in UI | Same reason as above. |

## Playlists (`/api/v1/playlist`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/playlist/create-playlist` | POST | `features/playlists/api/playlistApi.ts` → `createPlaylist()` | `PlaylistsPage` | Integrated | Uses backend field name `descripition` exactly. |
| `/playlist/get-all-playlist/:userPlaylistId` | GET | `getUserPlaylists()` | `PlaylistsPage` | Integrated | Cursor pagination. |
| `/playlist/get-all-playlist-videos/:playlistId` | GET | `getPlaylistDetails()` | `PlaylistDetailPage` | Integrated | Shows playlist videos/details. |
| `/playlist/update-playlist/:playlistId` | PATCH | `updatePlaylist()` | `PlaylistDetailPage` | Integrated | Sends only provided fields. |
| `/playlist/delete-playlist/:playlistId` | DELETE | `deletePlaylist()` | `PlaylistsPage`, `PlaylistDetailPage` | Integrated | Confirmed before delete. |
| `/playlist/upload-video/:playListId/:videoId` | POST | `addVideoToPlaylist()` | `PlaylistDetailPage` | Integrated | UI accepts a video ID (from watch URL) because backend has no video picker/search endpoint. |
| `/playlist/delete-video-playlist/:playlistId/:videoId` | DELETE | `removeVideoFromPlaylist()` | `PlaylistDetailPage` | Integrated | |

## Tweets (`/api/v1/tweet`)

| Endpoint | Method | Frontend API function | Used in | Status | Notes |
|---|---|---|---|---|---|
| `/tweet/create-tweet` | POST | `features/tweets/api/tweetApi.ts` → `createTweet()` | `MyTweetsPage` | Integrated | |
| `/tweet/get-all-tweets` | GET | `getMyTweets()` | `MyTweetsPage` | Integrated | Backend returns only the logged-in user's tweets; UI labels this "My Tweets" (not a global feed). |
| `/tweet/delete-tweet` | DELETE | `deleteTweet()` | `MyTweetsPage` | Integrated | Backend expects `tweetId` in request body. |

## Unsupported / missing backend features (hidden)

| Requested feature | Backend status | Frontend handling |
|---|---|---|
| Search videos | No search endpoint | No search bar/results page. |
| Subscriptions list / subscribe / unsubscribe | No subscription endpoints (model exists only) | No subscribe actions; channel page shows read-only status when profile payload includes it. |
| Comments list / update | No list/update endpoints (create/delete exist) | Comments section hidden on watch page with explanation. |
| Liked videos list | No endpoint | Not shown in nav/UI. |
| Tweet update | No endpoint | Not shown (create/delete only). |
| Watch history delete | No endpoint | History is read-only. |
| Related videos | No endpoint | Watch page shows link to Home instead of fake recommendations. |
| Shorts | No endpoint | Not shown. |
| Notifications | No endpoint | Not shown. |
| Current user (`/me`) | No endpoint | Session restore uses refresh endpoint + cached non-sensitive profile; user ID decoded from access token payload when possible. |
| Video edit/publish toggle | No endpoint | Not shown (upload/delete supported). |
| View/like counts for reactions | No counts/state endpoint | Like/dislike uses toggle response only; no fake counts. |

## Environment / integration notes
- Frontend API base URL: `VITE_API_BASE_URL` (default in `.env.example`: `/api/v1` for Vite dev proxy; can be set to `http://localhost:8000/api/v1` if backend CORS allows the frontend origin).
- Vite dev server runs on port 5173 and proxies `/api` to `http://localhost:8000` (backend unchanged).
- Axios uses `withCredentials: true` for refresh-cookie flow.
- Access token is kept in memory only (Zustand store); refresh token is never stored in localStorage.
- Global client state uses Zustand (`useAuthStore`); local UI state uses `useState`.
