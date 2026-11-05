import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'

interface LocationMarkerProps {
  map: Map | null
}

export const LocationMarker = ({ map }: LocationMarkerProps) => {
  useEffect(() => {
    if (!map) return

    // Get user's current location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords

        // Add user location source
        if (!map.getSource('user-location')) {
          map.addSource('user-location', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude]
                  },
                  properties: {
                    title: 'Your Location',
                    accuracy: accuracy
                  }
                }
              ]
            }
          })

          // Add accuracy circle layer
          map.addLayer({
            id: 'user-location-accuracy',
            type: 'circle',
            source: 'user-location',
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 0, 20, accuracy / 150],
              'circle-color': '#3b82f6',
              'circle-opacity': 0.1
            }
          })

          // Add user location marker layer
          map.addLayer({
            id: 'user-location-marker',
            type: 'circle',
            source: 'user-location',
            paint: {
              'circle-radius': 8,
              'circle-color': '#2563eb',
              'circle-stroke-width': 3,
              'circle-stroke-color': '#ffffff',
              'circle-opacity': 0.9
            }
          })

          // Add user location label
          map.addLayer({
            id: 'user-location-label',
            type: 'symbol',
            source: 'user-location',
            layout: {
              'text-field': '📍 You',
              'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
              'text-size': 12,
              'text-offset': [0, -2],
              'text-anchor': 'bottom'
            },
            paint: {
              'text-color': '#ffffff',
              'text-halo-color': '#2563eb',
              'text-halo-width': 2
            }
          })
        } else {
          // Update existing source
          const source = map.getSource('user-location')
          if (source && 'setData' in source) {
            ;(source as { setData: (data: unknown) => void }).setData({
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  geometry: {
                    type: 'Point',
                    coordinates: [longitude, latitude]
                  },
                  properties: {
                    title: 'Your Location',
                    accuracy: accuracy
                  }
                }
              ]
            })
          }
        }
      },
      (error) => {
        console.warn('Location access denied or unavailable:', error.message)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )

    return () => {
      // Cleanup is handled by Mapbox
    }
  }, [map])

  return null
}
