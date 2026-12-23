# Video Streaming App (Frontend)

React + TypeScript + Vite frontend for the existing `video-streaming-app/backend`.

## Stack
- React + TypeScript + Vite
- React Router DOM
- Tailwind CSS v4
- TanStack Query (server state)
- Zustand (global client auth state)
- React Hook Form + Zod (forms/validation)
- Axios (API client)
- Lucide React (icons)

## Setup
1. Install deps:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   copy .env.example .env
   ```
   Default uses Vite proxy:
   ```env
   VITE_API_BASE_URL=/api/v1
   ```
3. Start backend (separately) on `http://localhost:8000`.
4. Start frontend:
   ```bash
   npm run dev
   ```

## Notes
- Vite runs on port `5173` and proxies `/api` to `http://localhost:8000` (see `vite.config.ts`).
- Access token is kept in memory (Zustand). Refresh token is handled via httpOnly cookie by backend and is never stored in localStorage.
- No backend files were changed and no missing backend APIs were invented.
- See `FRONTEND_API_COVERAGE.md` for endpoint coverage and unsupported features.
