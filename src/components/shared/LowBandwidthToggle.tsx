import { useNetworkStore } from '@/stores/network.store'
import { Zap } from 'lucide-react'

export const LowBandwidthToggle = () => {
  const isLowBandwidth = useNetworkStore((state) => state.isLowBandwidth)
  const lowBandwidthManualOverride = useNetworkStore(
    (state) => state.lowBandwidthManualOverride
  )
  const toggleLowBandwidthOverride = useNetworkStore(
    (state) => state.toggleLowBandwidthOverride
  )

  return (
    <button
      onClick={toggleLowBandwidthOverride}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
        isLowBandwidth || lowBandwidthManualOverride
          ? 'bg-amber-100 text-amber-900 border-2 border-amber-300'
          : 'bg-gray-100 text-gray-700 border-2 border-gray-200 hover:border-amber-300'
      }`}
    >
      <span className="flex items-center gap-2">
        <Zap size={14} />
        Low-Bandwidth Mode
      </span>
      <span className="text-xs font-bold">{isLowBandwidth || lowBandwidthManualOverride ? 'ON' : 'OFF'}</span>
    </button>
  )
}
