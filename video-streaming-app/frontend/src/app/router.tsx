import { createBrowserRouter, Navigate } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/components/common/ProtectedRoute"
import { HomePage } from "@/features/videos/pages/HomePage"
import { WatchPage } from "@/features/videos/pages/WatchPage"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { RegisterPage } from "@/features/auth/pages/RegisterPage"
import { ChannelPage } from "@/features/users/pages/ChannelPage"
import { MyVideosPage } from "@/features/videos/pages/MyVideosPage"
import { UploadVideoPage } from "@/features/videos/pages/UploadVideoPage"
import { PlaylistsPage } from "@/features/playlists/pages/PlaylistsPage"
import { PlaylistDetailPage } from "@/features/playlists/pages/PlaylistDetailPage"
import { MyTweetsPage } from "@/features/tweets/pages/MyTweetsPage"
import { HistoryPage } from "@/features/history/pages/HistoryPage"
import { ProfilePage } from "@/features/users/pages/ProfilePage"
import { NotFoundPage } from "@/components/common/NotFoundPage"
import { SearchPage } from "@/features/videos/pages/SearchPage"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "watch/:videoId", element: <WatchPage /> },
          { path: "channel/:username", element: <ChannelPage /> },
          { path: "my-videos", element: <MyVideosPage /> },
          { path: "upload", element: <UploadVideoPage /> },
          { path: "playlists", element: <PlaylistsPage /> },
          { path: "playlists/:playlistId", element: <PlaylistDetailPage /> },
          { path: "tweets", element: <MyTweetsPage /> },
          { path: "history", element: <HistoryPage /> },
          { path: "profile", element: <ProfilePage /> },
          { path: "search", element: <SearchPage /> },
        ],
      },
      { path: "404", element: <NotFoundPage /> },
      { path: "*", element: <Navigate to="/404" replace /> },
    ],
  },
])
