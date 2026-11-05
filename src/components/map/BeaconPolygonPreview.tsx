import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import { useBeaconPolygonStore } from '@/stores/beaconPolygon.store'
import { beaconsToFeatureCollection } from '@/utils/beaconGeometry'

interface BeaconPolygonPreviewProps {
  map: Map
}

const SOURCE_ID = 'beacon-polygon-source'
const LINE_LAYER_ID = 'beacon-polygon-line'
const POINTS_LAYER_ID = 'beacon-polygon-points'
const LABELS_LAYER_ID = 'beacon-polygon-labels'

export const BeaconPolygonPreview = ({ map }: BeaconPolygonPreviewProps) => {
  const beacons = useBeaconPolygonStore((state) => state.beacons)

  useEffect(() => {
    if (!map.isStyleLoaded()) {
      console.log('Map style not loaded yet, waiting...')
      return
    }

    // Initialize source and layers on first render
    const initializeLayers = () => {
      // Add source if it doesn't exist
      if (!map.getSource(SOURCE_ID)) {
        map.addSource(SOURCE_ID, {
          type: 'geojson',
          data: beaconsToFeatureCollection(beacons),
        })

        // Add line layer
        map.addLayer({
          id: LINE_LAYER_ID,
          type: 'line',
          source: SOURCE_ID,
          filter: ['==', ['get', 'type'], 'line'],
          paint: {
            'line-color': '#06b6d4',
            'line-width': 3,
            'line-dasharray': [4, 4],
            'line-opacity': 0.8,
          },
        })

        // Add points layer
        map.addLayer({
          id: POINTS_LAYER_ID,
          type: 'circle',
          source: SOURCE_ID,
          filter: ['==', ['get', 'type'], 'point'],
          paint: {
            'circle-radius': 6,
            'circle-color': '#06b6d4',
            'circle-stroke-width': 2,
            'circle-stroke-color': '#fff',
            'circle-opacity': 0.9,
          },
        })

        // Add labels layer
        map.addLayer({
          id: LABELS_LAYER_ID,
          type: 'symbol',
          source: SOURCE_ID,
          filter: ['==', ['get', 'type'], 'point'],
          layout: {
            'text-field': ['get', 'label'],
            'text-size': 12,
            'text-offset': [0, 0],
            'text-anchor': 'center',
            'text-allow-overlap': true,
          },
          paint: {
            'text-color': '#fff',
            'text-halo-color': '#06b6d4',
            'text-halo-width': 2,
            'text-halo-blur': 1,
          },
        })

        console.log('✅ Beacon polygon layers initialized')
      }
    }

    // Wait for style to be fully loaded
    if (map.isStyleLoaded()) {
      initializeLayers()
    } else {
      map.on('style.load', initializeLayers)
    }

    return () => {
      map.off('style.load', initializeLayers)
    }
  }, [map])

  // Update source data when beacons change
  useEffect(() => {
    if (!map.isStyleLoaded()) {
      return
    }

    const source = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined
    if (source) {
      const featureCollection = beaconsToFeatureCollection(beacons)
      source.setData(featureCollection)
      console.log(`📍 Updated beacon layer with ${beacons.length} beacons`)
    }
  }, [beacons, map])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (map.getLayer(LABELS_LAYER_ID)) {
        map.removeLayer(LABELS_LAYER_ID)
      }
      if (map.getLayer(POINTS_LAYER_ID)) {
        map.removeLayer(POINTS_LAYER_ID)
      }
      if (map.getLayer(LINE_LAYER_ID)) {
        map.removeLayer(LINE_LAYER_ID)
      }
      if (map.getSource(SOURCE_ID)) {
        map.removeSource(SOURCE_ID)
      }
      console.log('🧹 Cleaned up beacon polygon layers')
    }
  }, [map])

  return null // This is a headless component
}
