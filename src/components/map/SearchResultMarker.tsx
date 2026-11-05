import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import { useSearchStore } from '@/stores/search.store'

interface SearchResultMarkerProps {
  map: Map | null
}

export const SearchResultMarker = ({ map }: SearchResultMarkerProps) => {
  const { lastSearch } = useSearchStore()

  useEffect(() => {
    if (!map || !lastSearch) return

    const [lon, lat] = lastSearch.coordinates

    // Add search result source
    if (!map.getSource('search-result')) {
      map.addSource('search-result', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: [lon, lat]
              },
              properties: {
                name: lastSearch.placeName
              }
            }
          ]
        }
      })

      // Add outer ring/pulse effect
      map.addLayer({
        id: 'search-result-ring',
        type: 'circle',
        source: 'search-result',
        paint: {
          'circle-radius': 20,
          'circle-color': '#f59e0b',
          'circle-opacity': 0.2
        }
      })

      // Add main marker
      map.addLayer({
        id: 'search-result-marker',
        type: 'circle',
        source: 'search-result',
        paint: {
          'circle-radius': 12,
          'circle-color': '#f59e0b',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.95
        }
      })

      // Add label with location name
      map.addLayer({
        id: 'search-result-label',
        type: 'symbol',
        source: 'search-result',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
          'text-size': 13,
          'text-offset': [0, -2.5],
          'text-anchor': 'bottom',
          'text-max-width': 15,
          'text-line-height': 1.2
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': '#f59e0b',
          'text-halo-width': 2
        }
      })

      // Add hover effect
      map.on('mouseenter', 'search-result-marker', () => {
        map.getCanvas().style.cursor = 'pointer'
        map.setPaintProperty('search-result-marker', 'circle-radius', 16)
      })

      map.on('mouseleave', 'search-result-marker', () => {
        map.getCanvas().style.cursor = ''
        map.setPaintProperty('search-result-marker', 'circle-radius', 12)
      })
    } else {
      // Update existing source
      const source = map.getSource('search-result')
      if (source && 'setData' in source) {
        ;(source as { setData: (data: unknown) => void }).setData({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: [lon, lat]
              },
              properties: {
                name: lastSearch.placeName
              }
            }
          ]
        })
      }
    }

    return () => {
      // Cleanup is handled by Mapbox
    }
  }, [map, lastSearch])

  return null
}
