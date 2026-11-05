import { create } from 'zustand'
import type { Feature, FeatureCollection, Polygon } from 'geojson'
import { area } from '@turf/turf'

// Simple UUID-like generator
const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36)

export interface BeaconPoint {
  id: string
  latitude: number
  longitude: number
  order: number
}

interface BeaconPolygonStore {
  isEnabled: boolean
  beacons: BeaconPoint[]

  // Actions
  toggleMode: (enabled: boolean) => void
  addBeacon: (lat: number, lon: number) => void
  removeBeacon: (id: string) => void
  clearAllBeacons: () => void
  getBeaconsAsFeatureCollection: () => FeatureCollection
  getPolygonFeature: () => Feature<Polygon> | null
}

export const useBeaconPolygonStore = create<BeaconPolygonStore>((set, get) => ({
  isEnabled: false,
  beacons: [],

  toggleMode: (enabled: boolean) => {
    set({ isEnabled: enabled })
    if (!enabled) {
      get().clearAllBeacons()
    }
  },

  addBeacon: (lat: number, lon: number) => {
    const state = get()
    const newBeacon: BeaconPoint = {
      id: generateId(),
      latitude: lat,
      longitude: lon,
      order: state.beacons.length + 1,
    }
    set({ beacons: [...state.beacons, newBeacon] })
  },

  removeBeacon: (id: string) => {
    const state = get()
    const filtered = state.beacons.filter((b) => b.id !== id)
    // Re-order beacons after removal
    const reordered = filtered.map((b, index) => ({ ...b, order: index + 1 }))
    set({ beacons: reordered })
  },

  clearAllBeacons: () => {
    set({ beacons: [] })
  },

  getBeaconsAsFeatureCollection: () => {
    const state = get()
    const features: Feature[] = []

    // Add line feature if 2+ beacons
    if (state.beacons.length >= 2) {
      const coordinates = state.beacons.map((b) => [b.longitude, b.latitude])
      features.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates,
        },
        properties: { type: 'line' },
      })
    }

    // Add point features with labels
    state.beacons.forEach((b) => {
      features.push({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [b.longitude, b.latitude],
        },
        properties: { type: 'point', label: b.order.toString() },
      })
    })

    return {
      type: 'FeatureCollection',
      features,
    }
  },

  getPolygonFeature: () => {
    const state = get()

    // Need at least 3 beacons to form a polygon
    if (state.beacons.length < 3) {
      return null
    }

    // Convert beacons to GeoJSON coordinates [lon, lat]
    const coordinates = state.beacons.map((b) => [b.longitude, b.latitude])

    // Close the ring by duplicating the first coordinate at the end
    const closedRing = [[...coordinates[0]], ...coordinates.map((c) => [...c]), [...coordinates[0]]] as [number, number][]

    const feature: Feature<Polygon> = {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [closedRing],
      },
      properties: {},
    }

    // Calculate area in square meters using Turf.js
    try {
      const areaResult = area(feature)
      // area() returns square meters
      ;(feature.properties as any).area_sqm = areaResult

      // Calculate center coordinates
      const lons = state.beacons.map((b) => b.longitude)
      const lats = state.beacons.map((b) => b.latitude)
      const centerLon = (Math.max(...lons) + Math.min(...lons)) / 2
      const centerLat = (Math.max(...lats) + Math.min(...lats)) / 2
      ;(feature.properties as any).center_lon = centerLon
      ;(feature.properties as any).center_lat = centerLat
    } catch (error) {
      console.error('Failed to calculate polygon area:', error)
      ;(feature.properties as any).area_sqm = 0
    }

    return feature
  },
}))
