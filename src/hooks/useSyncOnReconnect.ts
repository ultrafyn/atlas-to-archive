import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { syncService } from '@/services/syncService'
import { useNetworkStore } from '@/stores/network.store'

export const useSyncOnReconnect = () => {
  const queryClient = useQueryClient()
  const isOffline = useNetworkStore((state) => state.isOffline)
  const [isSyncing, setIsSyncing] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    const updatePendingCount = async () => {
      const count = await syncService.getPendingCount()
      setPendingCount(count)
    }

    updatePendingCount()
  }, [])

  useEffect(() => {
    if (isOffline) return

    const handleOnline = async () => {
      if (pendingCount === 0) return

      setIsSyncing(true)
      try {
        const { succeeded, failed } = await syncService.flushPending()
        await queryClient.invalidateQueries({ queryKey: ['lands'] })

        if (failed === 0) {
          console.log(`✅ Synced ${succeeded} lands`)
        } else {
          console.warn(`⚠️ Synced ${succeeded} lands, ${failed} failed`)
        }

        setPendingCount(0)
      } catch (error) {
        console.error('❌ Sync failed:', error)
      } finally {
        setIsSyncing(false)
      }
    }

    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [isOffline, pendingCount, queryClient])

  return { isSyncing, pendingCount }
}
