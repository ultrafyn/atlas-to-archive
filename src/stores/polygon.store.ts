import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { area } from '@turf/turf'
import type { Feature, Polygon } from 'geojson'

interface PolygonState {
  currentPolygon: Feature<Polygon> | null
  savedPolygons: Feature<Polygon>[]
  selectedPolygonId: string | null
  setCurrentPolygon: (polygon: Feature<Polygon>) => void
  clearCurrentPolygon: () => void
  addSavedPolygon: (polygon: Feature<Polygon>) => void
  removeSavedPolygon: (id: string) => void
  calculateArea: (polygon: Feature<Polygon>) => { sqm: number; hectares: number; acres: number }
}

export const usePolygonStore = create<PolygonState>()(
  persist(
    (set) => ({
      currentPolygon: null,
      savedPolygons: [],
      selectedPolygonId: null,
      setCurrentPolygon: (polygon) => set({ currentPolygon: polygon }),
      clearCurrentPolygon: () => set({ currentPolygon: null }),
      addSavedPolygon: (polygon) =>
        set((state) => ({
          savedPolygons: [...state.savedPolygons, polygon],
        })),
      removeSavedPolygon: (id) =>
        set((state) => ({
          savedPolygons: state.savedPolygons.filter((p) => p.id !== id),
        })),
      calculateArea: (polygon: Feature<Polygon>) => {
        const areaSqm = area(polygon)
        return {
          sqm: areaSqm,
          hectares: areaSqm / 10000,
          acres: areaSqm / 4047,
        }
      },
    }),
    {
      name: 'polygon-store',
      partialize: (state) => ({
        currentPolygon: state.currentPolygon,
        savedPolygons: state.savedPolygons,
      }),
    }
  )
)
