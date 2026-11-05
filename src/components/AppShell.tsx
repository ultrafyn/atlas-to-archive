// Browser-only app chrome: auth listener, map keys, offline sync, network banner.
import { useEffect, useState, type ReactNode } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import { useNavigate } from '@/lib/router-compat'
import { Toaster } from 'sonner'
import { initAuthListener } from '@/stores/auth.store'
import { useNetworkStatus } from '@/hooks/useNetworkStatus'
import { useSyncOnReconnect } from '@/hooks/useSyncOnReconnect'
import { NetworkBanner } from '@/components/shared/NetworkBanner'
import { getPublicMapConfig } from '@/lib/geo.functions'
import { setRuntimeConfig } from '@/lib/runtime-config'

export default function AppShell({ children, requireAuth = false }: { children: ReactNode; requireAuth?: boolean }) {
  const [configReady, setConfigReady] = useState(false)
  useNetworkStatus()
  useSyncOnReconnect()

  useEffect(() => {
    initAuthListener()
    try {
      if (localStorage.getItem('theme') === 'dark') document.documentElement.classList.add('dark')
    } catch { /* ignore */ }
    getPublicMapConfig()
      .then(setRuntimeConfig)
      .catch(() => {})
      .finally(() => setConfigReady(true))
  }, [])

  return (
    <>
      <NetworkBanner />
      {configReady ? (requireAuth ? <RequireAuth>{children}</RequireAuth> : children) : <PageLoader />}
      <Toaster position="bottom-right" />
    </>
  )
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-700 rounded-full animate-spin" />
        <p className="text-muted-foreground font-medium">Loading LandLocator…</p>
      </div>
    </div>
  )
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  useEffect(() => {
    if (ready && !isAuthenticated) navigate('/login', { replace: true })
  }, [ready, isAuthenticated])
  if (!ready || !isAuthenticated) return <PageLoader />
  return <>{children}</>
}
