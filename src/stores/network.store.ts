import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ConnectionType = '4g' | '3g' | '2g' | 'slow-2g' | 'unknown'

interface NetworkState {
  isOffline: boolean
  isLowBandwidth: boolean
  connectionType: ConnectionType
  lowBandwidthManualOverride: boolean
  setOffline: (offline: boolean) => void
  setLowBandwidth: (low: boolean) => void
  setConnectionType: (type: ConnectionType) => void
  toggleLowBandwidthOverride: () => void
}

export const useNetworkStore = create<NetworkState>()(
  persist(
    (set) => ({
      isOffline: false,
      isLowBandwidth: false,
      connectionType: 'unknown',
      lowBandwidthManualOverride: false,
      setOffline: (offline) => set({ isOffline: offline }),
      setLowBandwidth: (low) => set({ isLowBandwidth: low }),
      setConnectionType: (type) => set({ connectionType: type }),
      toggleLowBandwidthOverride: () =>
        set((state) => ({
          lowBandwidthManualOverride: !state.lowBandwidthManualOverride,
        })),
    }),
    {
      name: 'network-store',
      partialize: (state) => ({
        lowBandwidthManualOverride: state.lowBandwidthManualOverride,
      }),
    }
  )
)
