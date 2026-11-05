import { getMapboxToken } from '@/lib/runtime-config'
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
    const token = getMapboxToken()
    if (!token) {
      throw new Error('Mapbox token not configured. Add your Mapbox public token in project settings')
    }

    // Validate coordinates
    if (!Array.isArray(start) || !Array.isArray(end)) {
      throw new Error('Invalid coordinates format')
    }

    const [startLng, startLat] = start
    const [endLng, endLat] = end

    if (
      typeof startLng !== 'number' || typeof startLat !== 'number' ||
      typeof endLng !== 'number' || typeof endLat !== 'number'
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

    const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${startLng},${startLat};${endLng},${endLat}`
    const fullUrl = `${url}?steps=true&geometries=geojson&overview=full&access_token=${token}`

    console.log('🌐 Calling Mapbox Directions API:', fullUrl)

    try {
      const response = await fetch(fullUrl)

      if (!response.ok) {
        const errorData = await response.text()
        console.error('❌ Directions API Error:', response.status, errorData)

        if (response.status === 422) {
          throw new Error(
            'Invalid route: Ensure start and end points are at least 100m apart and reachable by ' + profile
          )
        } else if (response.status === 401 || response.status === 403) {
          throw new Error('Mapbox token invalid or expired. Check your .env file.')
        }

        throw new Error(`Directions API error (${response.status}): ${errorData || response.statusText}`)
      }

      const data = await response.json()

      if (data.code !== 'Ok') {
        throw new Error(`Route not found: ${data.code || 'Unknown error'}`)
      }

      return data as DirectionResponse
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Failed to get directions: Network error')
    }
  },
}
