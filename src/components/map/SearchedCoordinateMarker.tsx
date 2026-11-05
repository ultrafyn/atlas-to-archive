import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import mapboxgl from 'mapbox-gl'

interface SearchedCoordinateMarkerProps {
  map: Map | null
  coordinates: [number, number] | null
}

export const SearchedCoordinateMarker = ({ map, coordinates }: SearchedCoordinateMarkerProps) => {
  useEffect(() => {
    if (!map || !coordinates) return

    const sourceName = 'searched-coordinate'
    const layerName = 'searched-coordinate-layer'
    const labelLayerName = 'searched-coordinate-label'

    const [latitude, longitude] = coordinates

    // Add or update source
    if (!map.getSource(sourceName)) {
      // Create new source
      map.addSource(sourceName, {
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
                title: 'Searched Coordinate'
              }
            }
          ]
        }
      })

      // Add outer circle (glow effect)
      map.addLayer({
        id: `${layerName}-glow`,
        type: 'circle',
        source: sourceName,
        paint: {
          'circle-radius': 28,
          'circle-color': '#f97316',
          'circle-opacity': 0.2
        }
      })

      // Add main circle
      map.addLayer({
        id: layerName,
        type: 'circle',
        source: sourceName,
        paint: {
          'circle-radius': 12,
          'circle-color': '#f97316',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.9
        }
      })

      // Add label
      map.addLayer({
        id: labelLayerName,
        type: 'symbol',
        source: sourceName,
        layout: {
          'text-field': '📍',
          'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
          'text-size': 20,
          'text-offset': [0, -3.5],
          'text-anchor': 'center'
        },
        paint: {
          'text-opacity': 1
        }
      })

      // Add popup on hover
      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false
      })

      map.on('mouseenter', layerName, (e) => {
        map.getCanvas().style.cursor = 'pointer'
        if (e.features && e.features[0]) {
          popup
            .setLngLat([longitude, latitude])
            .setHTML(
              `<div style="padding: 8px; font-size: 12px; font-weight: 600;">
                <div>Searched Location</div>
                <div style="margin-top: 4px; font-family: monospace; font-size: 11px;">
                  ${latitude.toFixed(6)}, ${longitude.toFixed(6)}
                </div>
              </div>`
            )
            .addTo(map)
        }
      })

      map.on('mouseleave', layerName, () => {
        map.getCanvas().style.cursor = ''
        popup.remove()
      })
    } else {
      // Update existing source
      const source = map.getSource(sourceName)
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
                title: 'Searched Coordinate'
              }
            }
          ]
        })
      }
    }

    // Fly to the coordinate
    map.flyTo({
      center: [longitude, latitude],
      zoom: 15,
      duration: 1500
    })

    return () => {
      // Keep the marker visible - don't remove on unmount
    }
  }, [map, coordinates])

  return null
}
