import { getDirections } from '@/lib/geo.functions'
export interface DirectionStep {
  instruction: string
  distance: number
  duration: number
  name: string
  modifier?: string
}

export interface DirectionRoute {
  distance: number
  duration: number
  steps: DirectionStep[]
  legs?: { steps: (DirectionStep & { maneuver: { instruction: string } })[] }[]
  geometry: {
    coordinates: [number, number][]
    type: 'LineString'
  }
}

export interface DirectionResponse {
  code: string
  routes: DirectionRoute[]
  waypoints: Array<{
    hint: string
    distance: number
    name: string
    location: [number, number]
  }>
}

export const directionsAPI = {
  getDirections: async (
    start: [number, number],
    end: [number, number],
    profile: 'driving' | 'walking' | 'cycling' = 'driving'
  ): Promise<DirectionResponse> => {
    // Validate coordinates
    if (!Array.isArray(start) || !Array.isArray(end)) {
      throw new Error('Invalid coordinates format')
    }

    const [startLng, startLat] = start
    const [endLng, endLat] = end

    if (
      ![startLng, startLat, endLng, endLat].every(Number.isFinite)
    ) {
      throw new Error('Coordinates must be numbers')
    }

    if (startLng < -180 || startLng > 180 || startLat < -90 || startLat > 90) {
      throw new Error(`Invalid start coordinates: ${startLng}, ${startLat}`)
    }

    if (endLng < -180 || endLng > 180 || endLat < -90 || endLat > 90) {
      throw new Error(`Invalid end coordinates: ${endLng}, ${endLat}`)
    }

    // Check if coordinates are too close (less than 100m apart)
    const distance = Math.sqrt(Math.pow(endLng - startLng, 2) + Math.pow(endLat - startLat, 2))
    if (distance < 0.001) {
      throw new Error('Start and end points are too close (must be at least 100m apart)')
    }

    return getDirections({ data: { start, end, profile } })
  },
}
