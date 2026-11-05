import { useSyncOnReconnect } from '@/hooks/useSyncOnReconnect'
import { Cloud, CloudOff } from 'lucide-react'

export const SyncStatusBadge = () => {
  const { isSyncing, pendingCount } = useSyncOnReconnect()

  if (isSyncing) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 border border-blue-300 rounded-full text-xs font-semibold text-blue-900">
        <Cloud size={14} className="animate-bounce" />
        Syncing...
      </div>
    )
  }

  if (pendingCount > 0) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 border border-amber-300 rounded-full text-xs font-semibold text-amber-900">
        <CloudOff size={14} />
        {pendingCount} pending
      </div>
    )
  }

  return null
}
