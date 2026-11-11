import { useGetDirections } from './useDirections'
import { useDirectionsStore } from '@/stores/directions.store'
import { useCallback } from 'react'

interface GetDirectionsToLocationParams {
  name: string
  lat: number
  lon: number
  profile?: 'driving' | 'walking' | 'cycling'
  /** Explicit start [lng, lat]. Falls back to the device GPS when omitted. */
  start?: [number, number]
}

export const useDirectionsToLocation = () => {
  const setStartPoint = useDirectionsStore((state) => state.setStartPoint)
  const setEndPoint = useDirectionsStore((state) => state.setEndPoint)
  const setEnabled = useDirectionsStore((state) => state.setEnabled)
  const setMode = useDirectionsStore((state) => state.setMode)
  const getDirections = useGetDirections()

  const getDirectionsTo = useCallback(
    async (params: GetDirectionsToLocationParams) => {
      const { name, lat, lon, profile = 'driving', start } = params

      try {
        // Use the explicitly provided start, otherwise fall back to device GPS.
        let startCoords: [number, number]
        if (start) {
          startCoords = start
        } else {
          const position = await new Promise<GeolocationCoordinates>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              (pos) => resolve(pos.coords),
              (err) => reject(err)
            )
          })
          startCoords = [position.longitude, position.latitude]
        }
        const endCoords: [number, number] = [lon, lat]

        // Set up directions
        setEnabled(true)
        setStartPoint(startCoords)
        setEndPoint(endCoords)
        setMode('route-ready')

        // Get directions
        await getDirections.mutateAsync({
          start: startCoords,
          end: endCoords,
          profile,
        })

        return {
          success: true,
          message: `Directions to ${name} loaded`,
        }
      } catch (error) {
        const message =
          typeof error === 'object' && error !== null && 'code' in error && 'PERMISSION_DENIED' in error
            ? 'Unable to get your current location. Please enable location services.'
            : error instanceof Error
              ? error.message
              : 'Failed to get directions'

        return {
          success: false,
          message,
        }
      }
    },
    [getDirections, setEnabled, setMode, setStartPoint, setEndPoint]
  )

  return { getDirectionsTo }
}
