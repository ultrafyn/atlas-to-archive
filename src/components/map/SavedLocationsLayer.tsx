import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import { useLands } from '@/hooks/useLands'

interface Land {
  id: number
  title: string
  area_sqm: number
  center_lon: number
  center_lat: number
}

interface SavedLocationsLayerProps {
  map: Map | null
  filteredLands?: Land[]
}

export const SavedLocationsLayer = ({ map, filteredLands }: SavedLocationsLayerProps) => {
  const { data: defaultLands } = useLands()
  const lands = filteredLands || defaultLands

  useEffect(() => {
    if (!map || !lands || lands.length === 0) return

    const locationsGeoJson = {
      type: 'FeatureCollection',
      features: lands.map((land: Land) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [land.center_lon, land.center_lat],
        },
        properties: {
          name: land.title,
          area: `${(land.area_sqm / 10000).toFixed(2)} ha`,
          id: land.id,
        },
      })),
    }

    if (map.getSource('saved-locations')) {
      const source = map.getSource('saved-locations')
      if (source && 'setData' in source) {
        ;(source as { setData: (data: unknown) => void }).setData(locationsGeoJson)
      }
    } else {
      map.addSource('saved-locations', {
        type: 'geojson',
        data: locationsGeoJson,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any)

      map.addLayer({
        id: 'saved-locations-circles',
        type: 'circle',
        source: 'saved-locations',
        paint: {
          'circle-radius': 10,
          'circle-color': '#10b981',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.9,
        },
      })

      map.addLayer({
        id: 'saved-locations-labels',
        type: 'symbol',
        source: 'saved-locations',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
          'text-size': 14,
          'text-offset': [0, 2],
          'text-anchor': 'top',
          'text-max-width': 10,
          'icon-allow-overlap': true,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': '#10b981',
          'text-halo-width': 2,
          'text-halo-blur': 1,
        },
      })

      map.addLayer({
        id: 'saved-locations-area',
        type: 'symbol',
        source: 'saved-locations',
        layout: {
          'text-field': ['get', 'area'],
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': 10,
          'text-offset': [0, 4.5],
          'text-anchor': 'top',
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': '#10b981',
          'text-halo-width': 1.5,
        },
      })

      map.on('mouseenter', 'saved-locations-circles', () => {
        map.getCanvas().style.cursor = 'pointer'
        map.setPaintProperty('saved-locations-circles', 'circle-radius', 14)
      })

      map.on('mouseleave', 'saved-locations-circles', () => {
        map.getCanvas().style.cursor = ''
        map.setPaintProperty('saved-locations-circles', 'circle-radius', 10)
      })
    }
  }, [map, lands])

  return null
}
