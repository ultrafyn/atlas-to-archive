import { create } from 'zustand'
import type { DirectionRoute } from '@/api/directions.api'
import { createAsyncSlice, type AsyncSlice } from './asyncSlice'

type RoutingMode = 'driving' | 'walking' | 'cycling'

interface DirectionsState extends AsyncSlice {
  isEnabled: boolean
  mode: 'select-start' | 'select-end' | 'route-ready'
  profile: RoutingMode
  startPoint: [number, number] | null
  endPoint: [number, number] | null
  route: DirectionRoute | null
  currentUserPosition: { lat: number; lon: number } | null

  setEnabled: (enabled: boolean) => void
  setMode: (mode: 'select-start' | 'select-end' | 'route-ready') => void
  setProfile: (profile: RoutingMode) => void
  setStartPoint: (point: [number, number] | null) => void
  setEndPoint: (point: [number, number] | null) => void
  setRoute: (route: DirectionRoute | null) => void
  setCurrentUserPosition: (position: { lat: number; lon: number } | null) => void
  reset: () => void
}

const asyncSlice = createAsyncSlice()

export const useDirectionsStore = create<DirectionsState>((set) => ({
  ...asyncSlice,
  isEnabled: false,
  mode: 'select-start',
  profile: 'driving',
  startPoint: null,
  endPoint: null,
  route: null,
  currentUserPosition: null,

  setEnabled: (enabled) => set({ isEnabled: enabled }),
  setMode: (mode) => set({ mode }),
  setProfile: (profile) => set({ profile }),
  setStartPoint: (point) => set({ startPoint: point }),
  setEndPoint: (point) => set({ endPoint: point }),
  setRoute: (route) => set({ route }),
  setCurrentUserPosition: (position) => set({ currentUserPosition: position }),
  reset: () =>
    set({
      isEnabled: false,
      mode: 'select-start',
      startPoint: null,
      endPoint: null,
      route: null,
      currentUserPosition: null,
      isLoading: false,
      error: null,
    }),
}))
