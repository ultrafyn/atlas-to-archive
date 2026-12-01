import { getMapboxToken } from '@/lib/runtime-config'
import { useEffect, useRef, useState } from 'react'
import mapboxgl, { type Map } from 'mapbox-gl'
import { useNetworkStore } from '@/stores/network.store'
import { useDirectionsStore } from '@/stores/directions.store'
import 'mapbox-gl/dist/mapbox-gl.css'

interface MapContainerProps {
  onMapReady?: (map: Map) => void
}

export const MapContainer = ({ onMapReady }: MapContainerProps) => {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<Map | null>(null)
  const initialized = useRef(false)
  const [styleRevision, setStyleRevision] = useState(0)
  const hasFlownToTracking = useRef(false)
  const isLowBandwidth = useNetworkStore((state) => state.isLowBandwidth)
  const isDirectionsEnabled = useDirectionsStore((state) => state.isEnabled)
  const directionsMode = useDirectionsStore((state) => state.mode)
  const currentUserPosition = useDirectionsStore((state) => state.currentUserPosition)
  const route = useDirectionsStore(state => state.route)
  const startPoint = useDirectionsStore(state => state.startPoint)
  const endPoint = useDirectionsStore(state => state.endPoint)

  useEffect(() => {
    if (!mapContainer.current || initialized.current) return

    // Set token inside useEffect to ensure it's loaded
    const token = getMapboxToken()
    if (!token || token.includes('your-mapbox-token')) {
      console.error('Mapbox token not configured. Check your .env file.')
      return
    }
    mapboxgl.accessToken = token

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        // Satellite + streets hybrid: real imagery with road/place labels —
        // the core "see the actual land" promise of the app.
        style: 'mapbox://styles/mapbox/satellite-streets-v12',
        center: [0, 0],
        zoom: 2,
      })

      map.current.on('load', () => {
        // Enable globe projection for 3D sphere view
        map.current?.setProjection('globe')

        // Add directions sources and layers
        map.current?.addSource('directions-route', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        })

        map.current?.addLayer({
          id: 'directions-route-line',
          type: 'line',
          source: 'directions-route',
          paint: {
            'line-color': '#3b82f6',
            'line-width': 4,
            'line-opacity': 0.8,
          },
        })

        map.current?.addSource('directions-start', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        })

        map.current?.addLayer({
          id: 'directions-start-point',
          type: 'circle',
          source: 'directions-start',
          paint: {
            'circle-radius': 10,
            'circle-color': '#10b981',
            'circle-stroke-width': 3,
            'circle-stroke-color': '#fff',
          },
        })

        map.current?.addSource('directions-end', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        })

        map.current?.addLayer({
          id: 'directions-end-point',
          type: 'circle',
          source: 'directions-end',
          paint: {
            'circle-radius': 10,
            'circle-color': '#ef4444',
            'circle-stroke-width': 3,
            'circle-stroke-color': '#fff',
          },
        })

        initialized.current = true
        setStyleRevision(revision => revision + 1)
        if (map.current) onMapReady?.(map.current)
      })
    } catch (error) {
      console.error('Failed to initialize map:', error)
    }

    return () => {
      map.current?.remove()
    }
  }, [onMapReady])

  const addDirectionsLayers = () => {
    if (!map.current) return

    // Add directions sources and layers after style change
    if (!map.current.getSource('directions-route')) {
      map.current.addSource('directions-route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
    }

    if (!map.current.getLayer('directions-route-line')) {
      map.current.addLayer({
        id: 'directions-route-line',
        type: 'line',
        source: 'directions-route',
        paint: {
          'line-color': '#3b82f6',
          'line-width': 4,
          'line-opacity': 0.8,
        },
      })
    }

    if (!map.current.getSource('directions-start')) {
      map.current.addSource('directions-start', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
    }

    if (!map.current.getLayer('directions-start-point')) {
      map.current.addLayer({
        id: 'directions-start-point',
        type: 'circle',
        source: 'directions-start',
        paint: {
          'circle-radius': 10,
          'circle-color': '#10b981',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#fff',
        },
      })
    }

    if (!map.current.getSource('directions-end')) {
      map.current.addSource('directions-end', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
    }

    if (!map.current.getLayer('directions-end-point')) {
      map.current.addLayer({
        id: 'directions-end-point',
        type: 'circle',
        source: 'directions-end',
        paint: {
          'circle-radius': 10,
          'circle-color': '#ef4444',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#fff',
        },
      })
    }
  }

  useEffect(() => {
    if (!map.current || !initialized.current) return

    const style = isLowBandwidth
      ? 'mapbox://styles/mapbox/light-v11'
      : 'mapbox://styles/mapbox/satellite-streets-v12'

    console.log(`🎨 Switching map style to: ${isLowBandwidth ? 'light (low-bandwidth)' : 'satellite'}`)
    map.current.setStyle(style)

    // Re-add directions layers after style loads
    const handleStyleLoad = () => {
      addDirectionsLayers()
      setStyleRevision(revision => revision + 1)
    }

    map.current.on('style.load', handleStyleLoad)
    return () => {
      map.current?.off('style.load', handleStyleLoad)
    }
  }, [isLowBandwidth])

  // Handle directions clicks
  const handleMapClick = (e: mapboxgl.MapMouseEvent) => {
    const state = useDirectionsStore.getState()
    if (!state.isEnabled) return

    const coords: [number, number] = [e.lngLat.lng, e.lngLat.lat]
    console.log('🗺️ Map clicked at:', coords, 'Mode:', state.mode)

    if (state.mode === 'select-start') {
      state.setStartPoint(coords)
      state.setMode('select-end')
      console.log('✅ Start point set:', coords)
    } else if (state.mode === 'select-end') {
      state.setEndPoint(coords)
      console.log('✅ End point set:', coords)
    }
  }

  useEffect(() => {
    if (!map.current || !initialized.current) return

    // Only attach listener when directions are enabled
    if (isDirectionsEnabled) {
      map.current.on('click', handleMapClick)
      console.log('📌 Directions click listener attached')
    }

    return () => {
      if (map.current && isDirectionsEnabled) {
        map.current.off('click', handleMapClick)
        console.log('📌 Directions click listener removed')
      }
    }
  }, [isDirectionsEnabled, directionsMode])

  // Update cursor based on directions state
  useEffect(() => {
    if (!map.current || !initialized.current) return

    const canvas = map.current.getCanvas()

    if (isDirectionsEnabled && directionsMode !== 'route-ready') {
      canvas.style.cursor = 'crosshair'
      console.log('🎯 Crosshair cursor enabled')
    } else {
      canvas.style.cursor = 'grab'
    }
  }, [isDirectionsEnabled, directionsMode, initialized])

  // Update route display
  useEffect(() => {
    if (!map.current || !initialized.current) return

    // Update route line
    if (route?.geometry) {
      const coordinates = route.geometry.coordinates
      if (coordinates.length) {
        const bounds = new mapboxgl.LngLatBounds()
        coordinates.forEach(point => bounds.extend(point))
        map.current.fitBounds(bounds, { padding: 100, maxZoom: 16 })
      }
      (map.current.getSource('directions-route') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature' as const,
            geometry: route.geometry,
            properties: {},
          },
        ],
      })
    } else {
      (map.current.getSource('directions-route') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [],
      })
    }

    // Update start marker
    if (startPoint) {
      (map.current.getSource('directions-start') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature' as const,
            geometry: { type: 'Point', coordinates: startPoint },
            properties: {},
          },
        ],
      })
    } else {
      (map.current.getSource('directions-start') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [],
      })
    }

    // Update end marker
    if (endPoint) {
      (map.current.getSource('directions-end') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature' as const,
            geometry: { type: 'Point', coordinates: endPoint },
            properties: {},
          },
        ],
      })
    } else {
      (map.current.getSource('directions-end') as mapboxgl.GeoJSONSource)?.setData({
        type: 'FeatureCollection',
        features: [],
      })
    }
  }, [route, startPoint, endPoint, styleRevision])

  // Fly to user location when tracking starts
  useEffect(() => {
    if (!map.current || !initialized.current || !currentUserPosition) return
    if (directionsMode !== 'route-ready' || hasFlownToTracking.current) return

    // Fly to the user's current location
    map.current.flyTo({
      center: [currentUserPosition.lon, currentUserPosition.lat],
      zoom: 18,
      duration: 1500,
    })

    hasFlownToTracking.current = true
    console.log('🚀 Flew to tracking location:', currentUserPosition)
  }, [currentUserPosition, directionsMode])

  return <div ref={mapContainer} className="w-full h-full" />
}
