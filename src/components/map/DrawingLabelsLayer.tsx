import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import { usePolygonStore } from '@/stores/polygon.store'
import { calculatePolygonCenter, calculatePolygonArea, formatArea } from '@/utils/geometry'

interface DrawingLabelsLayerProps {
  map: Map | null
}

export const DrawingLabelsLayer = ({ map }: DrawingLabelsLayerProps) => {
  const { currentPolygon } = usePolygonStore()

  useEffect(() => {
    if (!map) return

    if (currentPolygon && currentPolygon.geometry?.coordinates?.[0]?.length > 0) {
      const coordinates = currentPolygon.geometry.coordinates[0]
      const center = calculatePolygonCenter(coordinates)
      const area = calculatePolygonArea(coordinates)
      const vertexCount = coordinates.length - 1

      const drawingData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [center.lon, center.lat],
            },
            properties: {
              area: formatArea(area),
              vertices: vertexCount,
            },
          },
        ],
      }

      if (map.getSource('drawing-labels')) {
        const source = map.getSource('drawing-labels')
        if (source && 'setData' in source) {
          ;(source as { setData: (data: unknown) => void }).setData(drawingData)
        }
      } else {
        map.addSource('drawing-labels', {
          type: 'geojson',
          data: drawingData,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any)

        map.addLayer({
          id: 'drawing-outline',
          type: 'line',
          source: 'drawing-labels',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#3b82f6',
            'line-width': 2,
            'line-dasharray': [2, 2],
            'line-opacity': 0.5,
          },
        })

        map.addLayer({
          id: 'drawing-area-label',
          type: 'symbol',
          source: 'drawing-labels',
          layout: {
            'text-field': 'Drawing: {area}\n({vertices} points)',
            'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
            'text-size': 13,
            'text-anchor': 'center',
            'text-max-width': 15,
            'text-line-height': 1.3,
          },
          paint: {
            'text-color': '#ffffff',
            'text-halo-color': '#3b82f6',
            'text-halo-width': 2,
          },
        })
      }
    } else {
      if (map.getSource('drawing-labels')) {
        if (map.getLayer('drawing-area-label')) map.removeLayer('drawing-area-label')
        if (map.getLayer('drawing-outline')) map.removeLayer('drawing-outline')
        map.removeSource('drawing-labels')
      }
    }

    return () => {
      // Cleanup handled by Mapbox
    }
  }, [map, currentPolygon])

  return null
}
