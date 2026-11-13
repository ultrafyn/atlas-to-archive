import { getMapboxToken } from '@/lib/runtime-config'
import { useEffect, useRef } from 'react'
import mapboxgl, { type Map } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Feature, Polygon } from 'geojson'

interface LandMapViewerProps {
  polygon: Feature<Polygon>
}

export const LandMapViewer = ({ polygon }: LandMapViewerProps) => {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<Map | null>(null)
  const initialized = useRef(false)

  useEffect(() => {
    if (!mapContainer.current || initialized.current) return

    const token = getMapboxToken()
    if (!token || token.includes('your-mapbox-token')) {
      console.error('Mapbox token not configured')
      return
    }
    mapboxgl.accessToken = token

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/satellite-v9',
        center: [0, 0],
        zoom: 2,
      })

      map.current.on('load', () => {
        if (!map.current) return
        initialized.current = true

        // Add polygon source and layer
        if (polygon && polygon.geometry) {
          map.current.addSource('polygon-source', {
            type: 'geojson',
            data: polygon,
          })

          map.current.addLayer({
            id: 'polygon-fill',
            type: 'fill',
            source: 'polygon-source',
            paint: {
              'fill-color': '#00bcd4',
              'fill-opacity': 0.3,
            },
          })

          map.current.addLayer({
            id: 'polygon-outline',
            type: 'line',
            source: 'polygon-source',
            paint: {
              'line-color': '#00bcd4',
              'line-width': 3,
            },
          })

          // Fit map to polygon bounds
          const coordinates = polygon.geometry.coordinates[0]
          const bounds = coordinates.reduce(
            (bounds, coord) => {
              return bounds.extend(coord as [number, number])
            },
            new mapboxgl.LngLatBounds(coordinates[0] as [number, number], coordinates[0] as [number, number])
          )

          map.current.fitBounds(bounds, { padding: 50, maxZoom: 18 })
        }
      })
    } catch (error) {
      console.error('Failed to initialize map:', error)
    }

    return () => {
      map.current?.remove()
      map.current = null
      initialized.current = false
    }
  }, [polygon])

  return <div ref={mapContainer} className="w-full h-full" />
}
