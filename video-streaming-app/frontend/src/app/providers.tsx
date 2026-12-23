import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/features/auth/hooks/useAuth'

export function AppProviders({ children }: { children: ReactNode }) {
  const initAuth = useAuthStore((s) => s.initAuth)

  useEffect(() => {
    void initAuth()
  }, [initAuth])

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
