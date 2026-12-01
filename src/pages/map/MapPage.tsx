import { useState, useRef, useEffect, useCallback } from 'react'
import type { Map } from 'mapbox-gl'
import { Plus, Minus, MapPin, Globe, Layers, Navigation, Route } from 'lucide-react'
import { MapContainer } from '@/components/map/MapContainer'
import { JourneyTracker } from '@/components/map/JourneyTracker'
import { PolygonDrawer } from '@/components/map/PolygonDrawer'
import { MapLabels } from '@/components/map/MapLabels'
import { LocationMarker } from '@/components/map/LocationMarker'
import { SearchResultMarker } from '@/components/map/SearchResultMarker'
import { BeaconMarkers } from '@/components/map/BeaconMarkers'
import { SearchedCoordinateMarker } from '@/components/map/SearchedCoordinateMarker'
import { SavePolygonDialog } from '@/components/lands/SavePolygonDialog'
import { SearchBar } from '@/components/map/CoordinateSearch'
import { DirectionsControl } from '@/components/map/DirectionsControl'
import { MenuDrawer } from '@/components/MenuDrawer'
import { MapTypeSelector } from '@/components/map/MapTypeSelector'
import { StreetViewModal } from '@/components/map/StreetViewModal'
import { LocationDetailsBottomSheet } from '@/components/map/LocationDetailsBottomSheet'
import { BeaconPolygonMode } from '@/components/map/BeaconPolygonMode'
import { BeaconPolygonPreview } from '@/components/map/BeaconPolygonPreview'
import { usePolygonStore } from '@/stores/polygon.store'
import { useBeaconPolygonStore } from '@/stores/beaconPolygon.store'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import type { SavedLocation, Beacon } from '@/api/lands.api'

function MapPageContent() {
  const [map, setMap] = useState<Map | null>(null)
  const { currentPolygon } = usePolygonStore()
  const { isEnabled: beaconModeEnabled } = useBeaconPolygonStore()
  const [enable3D, setEnable3D] = useState(false)
  const [terrainExaggeration] = useState(1.5)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mapTypeOpen, setMapTypeOpen] = useState(false)
  const [streetViewOpen, setStreetViewOpen] = useState(false)
  const [streetViewCoords, setStreetViewCoords] = useState<[number, number]>([0, 0])
  const [viewedLand, setViewedLand] = useState<SavedLocation | null>(null)
  const [viewedLandBeacons, setViewedLandBeacons] = useState<Beacon[]>([])
  const [searchedCoordinates, setSearchedCoordinates] = useState<[number, number] | null>(null)
  const [directionsOpen, setDirectionsOpen] = useState(false)

  // Keep the latest viewed land in a ref so the (single) style.load listener
  // can re-draw it after the map style changes without re-binding.
  const viewedLandRef = useRef<SavedLocation | null>(null)
  useEffect(() => {
    viewedLandRef.current = viewedLand
  }, [viewedLand])

  const removeLandOutline = useCallback((mapInstance: Map, landId: number) => {
    const fillLayer = `land-outline-fill-${landId}`
    const lineLayer = `land-outline-layer-${landId}`
    const sourceName = `land-outline-${landId}`
    if (mapInstance.getLayer(fillLayer)) mapInstance.removeLayer(fillLayer)
    if (mapInstance.getLayer(lineLayer)) mapInstance.removeLayer(lineLayer)
    if (mapInstance.getSource(sourceName)) mapInstance.removeSource(sourceName)
  }, [])

  const drawLandOutline = useCallback((mapInstance: Map, land: SavedLocation) => {
    if (!land.polygon) return
    const sourceName = `land-outline-${land.id}`
    const lineLayer = `land-outline-layer-${land.id}`
    const fillLayer = `land-outline-fill-${land.id}`

    // Idempotent: clear any existing copy first (e.g. re-draw after style change).
    removeLandOutline(mapInstance, land.id)

    mapInstance.addSource(sourceName, {
      type: 'geojson',
      data: land.polygon as any,
    })
    mapInstance.addLayer({
      id: fillLayer,
      type: 'fill',
      source: sourceName,
      paint: {
        'fill-color': '#0F766E',
        'fill-opacity': 0.15,
      },
    })
    mapInstance.addLayer({
      id: lineLayer,
      type: 'line',
      source: sourceName,
      paint: {
        'line-color': '#0F766E',
        'line-width': 3,
        'line-opacity': 0.95,
      },
    })
  }, [removeLandOutline])

  const handleViewLandOnMap = (land: SavedLocation) => {
    if (!map) return

    // Remove the previously viewed parcel (if different).
    const previous = viewedLandRef.current
    if (previous && previous.id !== land.id) {
      removeLandOutline(map, previous.id)
    }

    drawLandOutline(map, land)

    map.flyTo({
      center: [land.center_lon, land.center_lat],
      zoom: 14,
      duration: 1500,
    })

    setViewedLandBeacons(land.beacons && land.beacons.length > 0 ? land.beacons : [])
    setViewedLand(land)
  }

  // Re-draw the viewed parcel whenever the map style changes (changing layers
  // via setStyle wipes all user-added sources/layers).
  useEffect(() => {
    if (!map) return
    const handleStyleLoad = () => {
      const land = viewedLandRef.current
      if (land) drawLandOutline(map, land)
    }
    map.on('style.load', handleStyleLoad)
    return () => {
      map.off('style.load', handleStyleLoad)
    }
  }, [map, drawLandOutline])

  // Build the 3D scene: terrain DEM + extruded buildings + sky + atmospheric fog.
  // Idempotent and re-appliable after a style change (setStyle wipes everything).
  const apply3DScene = useCallback(
    (m: Map) => {
      if (!m.getSource('mapbox-dem')) {
        m.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
        } as Parameters<typeof m.addSource>[1])
      }
      m.setTerrain({ source: 'mapbox-dem', exaggeration: terrainExaggeration })

      // Sky / sun atmosphere for a natural horizon on tilted views.
      if (!m.getLayer('sky')) {
        m.addLayer({
          id: 'sky',
          type: 'sky',
          paint: {
            'sky-type': 'atmosphere',
            'sky-atmosphere-sun': [0.0, 90.0],
            'sky-atmosphere-sun-intensity': 15,
          },
        } as Parameters<typeof m.addLayer>[0])
      }

      // Extruded buildings (soft shadow base + body + edge outline). Only on
      // styles that carry the `composite` building source (satellite-streets/streets).
      if (!m.getLayer('3d-buildings') && m.getSource('composite')) {
        const layers = m.getStyle().layers
        let insertBeforeLayer = ''
        for (const layer of layers) {
          if (layer.type === 'symbol') {
            insertBeforeLayer = layer.id
            break
          }
        }

        m.addLayer({
          id: '3d-buildings-shadow',
          source: 'composite',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 15,
          paint: {
            'fill-extrusion-color': '#000000',
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.12,
          },
        }, insertBeforeLayer)

        m.addLayer({
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 15,
          paint: {
            'fill-extrusion-color': [
              'interpolate', ['linear'], ['get', 'height'],
              0, '#e2e8f0', 50, '#cbd5e1', 100, '#a7b3c4', 200, '#8a97aa', 500, '#6b7888',
            ],
            // Grow buildings in smoothly as you zoom past 15 (avoids popping).
            'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.6, ['get', 'height']],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.9,
            'fill-extrusion-vertical-gradient': true,
          },
        }, '3d-buildings-shadow')

        m.addLayer({
          id: '3d-buildings-outline',
          source: 'composite',
          'source-layer': 'building',
          type: 'line',
          minzoom: 15.5,
          paint: {
            'line-color': '#94a3b8',
            'line-width': 0.5,
            'line-opacity': 0.25,
          },
        }, '3d-buildings')
      }

      m.setFog({
        range: [0.5, 10],
        color: 'rgb(220, 233, 245)',
        'high-color': 'rgb(36, 92, 148)',
        'horizon-blend': 0.1,
        'space-color': 'rgb(11, 11, 25)',
        'star-intensity': 0.15,
      } as Parameters<typeof m.setFog>[0])
    },
    [terrainExaggeration]
  )

  const remove3DScene = useCallback((m: Map) => {
    m.setTerrain(null)
    m.setFog(null)
    for (const id of ['3d-buildings-outline', '3d-buildings', '3d-buildings-shadow', 'sky']) {
      if (m.getLayer(id)) m.removeLayer(id)
    }
  }, [])

  const handleToggle3D = (enabled: boolean) => {
    if (!map) return
    try {
      if (enabled) {
        apply3DScene(map)
        // Tilt the camera so terrain & buildings actually read as 3D.
        map.easeTo({ pitch: 65, duration: 1200, essential: true })
        setEnable3D(true)
      } else {
        remove3DScene(map)
        map.easeTo({ pitch: 0, bearing: 0, duration: 800, essential: true })
        setEnable3D(false)
      }
    } catch (error) {
      console.warn('Error toggling 3D:', error)
    }
  }

  // Re-apply the 3D scene after a style change (setStyle wipes custom layers).
  const enable3DRef = useRef(false)
  useEffect(() => {
    enable3DRef.current = enable3D
  }, [enable3D])
  useEffect(() => {
    if (!map) return
    const handler = () => {
      if (enable3DRef.current) apply3DScene(map)
    }
    map.on('style.load', handler)
    return () => {
      map.off('style.load', handler)
    }
  }, [map, apply3DScene])


  return (
    <>
      <div className="w-full h-screen bg-gray-100 flex overflow-hidden">
        {/* MAIN MAP AREA - Full screen */}
        <div className="flex-1 relative h-full w-full overflow-hidden">
          <MapContainer onMapReady={setMap} />

          {/* Polygon drawing */}
          <PolygonDrawer map={map} disabled={beaconModeEnabled} />

          {/* Beacon polygon preview */}
          {beaconModeEnabled && map && <BeaconPolygonPreview map={map} />}

          {/* User location marker */}
          <LocationMarker map={map} />

          {/* Search result marker */}
          <SearchResultMarker map={map} />

          {/* Beacon markers */}
          <BeaconMarkers map={map} beacons={viewedLandBeacons} locationId={viewedLand?.id || undefined} />

          {/* Searched coordinate marker */}
          <SearchedCoordinateMarker map={map} coordinates={searchedCoordinates} />

          {/* Map labels */}
          <MapLabels map={map} filteredLands={[]} />
        </div>
      </div>

      {/* FLOATING PANELS & CONTROLS - Outside main container */}
      {/* Beacon Polygon Mode */}
      {beaconModeEnabled && <BeaconPolygonMode />}

      {/* Menu Drawer */}
      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onViewLandOnMap={handleViewLandOnMap}
        onCoordinateMarked={setSearchedCoordinates}
      />

      {/* Map Type Selector */}
      <MapTypeSelector
        open={mapTypeOpen}
        onClose={() => setMapTypeOpen(false)}
        map={map}
        enable3D={enable3D}
        onToggle3D={handleToggle3D}
        onStreetView={(coords) => {
          setStreetViewCoords(coords)
          setStreetViewOpen(true)
        }}
      />

      {/* Street View Modal */}
      <StreetViewModal
        open={streetViewOpen}
        onClose={() => setStreetViewOpen(false)}
        latitude={streetViewCoords[1]}
        longitude={streetViewCoords[0]}
      />

      {/* Location Details Bottom Sheet - Shows when user searches a location */}
      <LocationDetailsBottomSheet />
      <JourneyTracker map={map} />

      {/* DIRECTIONS PANEL */}
      {directionsOpen && (
        <DirectionsControl
          onClose={() => setDirectionsOpen(false)}
          proximity={map ? [map.getCenter().lng, map.getCenter().lat] : undefined}
        />
      )}

      {/* Save Dialog - Shows automatically when drawing */}
      {currentPolygon && (
        <div className="save-dialog-container">
          <SavePolygonDialog onClose={() => {}} />
        </div>
      )}

      {/* Search Bar - Top Center (includes menu button) */}
      <SearchBar map={map} onMenuClick={() => setMenuOpen(!menuOpen)} />

      {/* Zoom In - Bottom Right */}
      <button type="button" onClick={() => map?.zoomIn()} className="floating-btn btn-zoom-in" title="Zoom in">
        <Plus size={24} />
      </button>

      {/* Zoom Out - Bottom Right */}
      <button type="button" onClick={() => map?.zoomOut()} className="floating-btn btn-zoom-out" title="Zoom out">
        <Minus size={24} />
      </button>

      {/* Locate - Bottom Right */}
      <button type="button" onClick={() => navigator.geolocation.getCurrentPosition((pos) => { map?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14, duration: 1000 }) })} className="floating-btn btn-locate" title="Go to current location">
        <MapPin size={24} />
      </button>

      {/* Directions - Bottom Right */}
      <button
        type="button"
        onClick={() => setDirectionsOpen((o) => !o)}
        className={`floating-btn btn-directions ${directionsOpen ? 'active' : ''}`}
        title="Get directions"
      >
        <Route size={24} />
      </button>

      {/* Beacon Mode - Bottom Right */}
      <button
        type="button"
        onClick={() => {
          const toggleBeaconMode = useBeaconPolygonStore.getState().toggleMode
          toggleBeaconMode(!beaconModeEnabled)
        }}
        className={`floating-btn btn-beacon-mode ${beaconModeEnabled ? 'active' : ''}`}
        title={beaconModeEnabled ? 'Exit beacon mode' : 'Create polygon by beacons'}
      >
        <Navigation size={24} />
      </button>

      {/* Map Type - Bottom Right */}
      <button
        type="button"
        onClick={() => setMapTypeOpen(!mapTypeOpen)}
        className="floating-btn btn-map-type"
        title="Map type and layers"
      >
        <Layers size={24} />
      </button>

      {/* Reset - Bottom Right */}
      <button type="button" onClick={() => map?.flyTo({ center: [0, 0], zoom: 2, duration: 1000 })} className="floating-btn btn-reset" title="Reset view">
        <Globe size={24} />
      </button>
    </>
  )
}

export default function MapPage() {
  return (
    <ErrorBoundary>
      <MapPageContent />
    </ErrorBoundary>
  )
}
