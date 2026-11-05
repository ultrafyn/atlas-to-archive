import { useEffect, useState } from 'react'
import type { Map } from 'mapbox-gl'
import type { Beacon } from '@/api/lands.api'

interface BeaconMarkersProps {
  map: Map | null
  beacons: Beacon[]
  locationId?: number
  onBeaconSelect?: (beacon: Beacon) => void
}

export const BeaconMarkers = ({ map, beacons, locationId, onBeaconSelect }: BeaconMarkersProps) => {
  const [selectedBeaconId, setSelectedBeaconId] = useState<number | null>(null)

  useEffect(() => {
    if (!map || !beacons || beacons.length === 0) return

    const sourceName = `beacons-source-${locationId}`
    const layerName = `beacons-layer-${locationId}`
    const highlightLayerName = `beacons-highlight-${locationId}`

    // Create GeoJSON features from beacons
    const features = beacons.map((beacon) => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Point' as const,
        coordinates: [beacon.longitude, beacon.latitude]
      },
      properties: {
        id: beacon.id,
        beacon_number: beacon.beacon_number,
        notes: beacon.notes
      }
    }))

    // Add or update source
    if (!map.getSource(sourceName)) {
      map.addSource(sourceName, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features
        }
      })

      // Add beacon marker circle layer
      map.addLayer({
        id: layerName,
        type: 'circle',
        source: sourceName,
        paint: {
          'circle-radius': 18,
          'circle-color': '#06b6d4',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff',
          'circle-opacity': 0.8
        }
      })

      // Add highlight layer (visible when selected)
      map.addLayer({
        id: highlightLayerName,
        type: 'circle',
        source: sourceName,
        paint: {
          'circle-radius': 24,
          'circle-color': 'rgba(6, 182, 212, 0)',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#06b6d4',
          'circle-opacity': 0
        }
      })

      // Add beacon number labels
      map.addLayer({
        id: `beacons-labels-${locationId}`,
        type: 'symbol',
        source: sourceName,
        layout: {
          'text-field': ['get', 'beacon_number'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 14,
          'text-offset': [0, 0],
          'text-anchor': 'center'
        },
        paint: {
          'text-color': '#ffffff',
          'text-halo-color': '#0891b2',
          'text-halo-width': 1.5
        }
      })

      // Handle click on beacons
      map.on('click', layerName, (e) => {
        const feature = e.features?.[0]
        if (feature && feature.properties) {
          const beaconId = feature.properties.id
          setSelectedBeaconId(beaconId)

          const selectedBeacon = beacons.find((b) => b.id === beaconId)
          if (selectedBeacon) {
            onBeaconSelect?.(selectedBeacon)
          }

          // Update highlight
          map.setFilter(highlightLayerName, ['==', ['get', 'id'], beaconId])
          map.setPaintProperty(highlightLayerName, 'circle-opacity', 0.2)
        }
      })

      // Change cursor on hover
      map.on('mouseenter', layerName, () => {
        map.getCanvas().style.cursor = 'pointer'
      })
      map.on('mouseleave', layerName, () => {
        map.getCanvas().style.cursor = ''
      })
    } else {
      // Update existing source with new beacons
      const source = map.getSource(sourceName)
      if (source && 'setData' in source) {
        ;(source as { setData: (data: unknown) => void }).setData({
          type: 'FeatureCollection',
          features
        })
      }
    }

    return () => {
      // Don't remove layers on unmount - they might be needed elsewhere
    }
  }, [map, beacons, locationId, onBeaconSelect])

  // Clear highlight when no beacon is selected
  useEffect(() => {
    if (!map || !locationId) return

    const highlightLayerName = `beacons-highlight-${locationId}`
    if (selectedBeaconId === null) {
      const layer = map.getLayer(highlightLayerName)
      if (layer) {
        map.setPaintProperty(highlightLayerName, 'circle-opacity', 0)
      }
    }
  }, [selectedBeaconId, map, locationId])

  return null
}
