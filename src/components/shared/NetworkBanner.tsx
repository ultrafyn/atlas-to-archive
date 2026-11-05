import { useNetworkStore } from '@/stores/network.store'
import { AlertCircle, WifiOff } from 'lucide-react'

export const NetworkBanner = () => {
  const isOffline = useNetworkStore((state) => state.isOffline)
  const isLowBandwidth = useNetworkStore((state) => state.isLowBandwidth)
  const connectionType = useNetworkStore((state) => state.connectionType)

  if (!isOffline && !isLowBandwidth) {
    return null
  }

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium ${
        isOffline
          ? 'bg-red-100 border-b-2 border-red-300 text-red-800'
          : 'bg-amber-100 border-b-2 border-amber-300 text-amber-800'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff size={16} />
          <span>🌐 Offline — showing cached data</span>
        </>
      ) : (
        <>
          <AlertCircle size={16} />
          <span>📊 Low bandwidth ({connectionType}) — some features disabled</span>
        </>
      )}
    </div>
  )
}
