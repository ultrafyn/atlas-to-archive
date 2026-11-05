import { create } from 'zustand'
import type { Map } from 'mapbox-gl'

interface MapState {
  mapRef: React.RefObject<Map> | null
  center: [number, number]
  zoom: number
  selectedLayers: string[]
  setMapRef: (ref: React.RefObject<Map>) => void
  setCenter: (center: [number, number]) => void
  setZoom: (zoom: number) => void
  toggleLayer: (layer: string) => void
}

export const useMapStore = create<MapState>((set) => ({
  mapRef: null,
  center: [0, 0],
  zoom: 2,
  selectedLayers: ['satellite'],
  setMapRef: (ref) => set({ mapRef: ref }),
  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  toggleLayer: (layer) =>
    set((state) => ({
      selectedLayers: state.selectedLayers.includes(layer)
        ? state.selectedLayers.filter((l) => l !== layer)
        : [...state.selectedLayers, layer],
    })),
}))
