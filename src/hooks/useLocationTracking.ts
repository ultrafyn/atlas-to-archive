import { useEffect, useRef, useCallback } from 'react'

export interface LocationUpdate {
  latitude: number
  longitude: number
  accuracy: number
  timestamp: number
}

export const useLocationTracking = (
  enabled: boolean,
  onLocationUpdate?: (location: LocationUpdate) => void,
  onError?: (error: GeolocationPositionError) => void
) => {
  const watchId = useRef<number | null>(null)
  const currentLocation = useRef<LocationUpdate | null>(null)

  const updateCurrentLocation = useCallback((location: LocationUpdate) => {
    currentLocation.current = location
    onLocationUpdate?.(location)
  }, [onLocationUpdate])

  const getCurrentLocation = useCallback(
    (): Promise<LocationUpdate> => {
      return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location: LocationUpdate = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp,
            }
            updateCurrentLocation(location)
            resolve(location)
          },
          (error) => {
            reject(error)
          },
          {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 10000,
          }
        )
      })
    },
    [updateCurrentLocation]
  )

  const startTracking = useCallback(() => {
    if (watchId.current !== null) return
    if (!navigator.geolocation) {
      onError?.({ code: 2, message: 'Location is not supported on this device' } as GeolocationPositionError)
      return
    }

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const location: LocationUpdate = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        }
        updateCurrentLocation(location)
        console.log('📍 Location updated:', location)
      },
      (error) => {
        console.error('❌ Tracking error:', error)
        onError?.(error)
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 30000,
      }
    )

    console.log('🎯 Location tracking started')
  }, [updateCurrentLocation, onError])

  const stopTracking = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
      console.log('🛑 Location tracking stopped')
    }
  }, [])

  const getTrackedLocation = useCallback(() => {
    return currentLocation.current
  }, [])

  useEffect(() => {
    if (enabled) {
      startTracking()
    } else {
      stopTracking()
    }

    return () => {
      stopTracking()
    }
  }, [enabled, startTracking, stopTracking])

  return {
    getCurrentLocation,
    startTracking,
    stopTracking,
    getTrackedLocation,
  }
}
