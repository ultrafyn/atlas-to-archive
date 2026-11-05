import { useEffect, useRef } from 'react'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'
import type { Map } from 'mapbox-gl'
import type { Feature, Polygon } from 'geojson'
import { usePolygonStore } from '@/stores/polygon.store'

interface DrawFeature {
  type: 'Feature'
  geometry: {
    type: string
    coordinates: unknown
  }
  properties: Record<string, unknown>
}

interface PolygonDrawerProps {
  map: Map | null
  disabled?: boolean
}

type DrawHandler = (() => void) | null

export const PolygonDrawer = ({ map, disabled = false }: PolygonDrawerProps) => {
  const drawRef = useRef<MapboxDraw | null>(null)
  const { setCurrentPolygon } = usePolygonStore()
  const handlersRef = useRef<{ create: DrawHandler; update: DrawHandler; delete: DrawHandler }>({
    create: null,
    update: null,
    delete: null
  })

  useEffect(() => {
    if (!map || disabled) return

    try {
      const draw = new MapboxDraw({
        displayControlsDefault: true,
        controls: {
          polygon: true,
          trash: true,
          combine_features: true,
          uncombine_features: true
        },
      })

      map.addControl(draw)
      drawRef.current = draw

      const updateDrawing = () => {
        const data = draw.getAll()
        console.log('🖍️ [Drawer] Features in draw state:', data.features.length, data.features.map((f: any) => `${f.geometry.type}`))
        const polygons = (data.features as DrawFeature[]).filter((f: DrawFeature) => f.geometry.type === 'Polygon')
        if (polygons.length > 0) {
          const polygon = polygons[0] as any
          console.log('📦 [Drawer] Setting polygon with', polygon.geometry.coordinates.length, 'rings')
          setCurrentPolygon(polygons[0] as Feature<Polygon>)
        } else {
          console.warn('⚠️ [Drawer] No polygons found in draw state')
        }
      }

      const onDrawCreate = () => updateDrawing()
      const onDrawUpdate = () => updateDrawing()
      const onDrawDelete = () => {
        const emptyPolygon: Feature<Polygon> = {
          type: 'Feature',
          geometry: { type: 'Polygon', coordinates: [] },
          properties: {}
        }
        setCurrentPolygon(emptyPolygon)
      }

      handlersRef.current = { create: onDrawCreate, update: onDrawUpdate, delete: onDrawDelete }

      map.on('draw.create', onDrawCreate)
      map.on('draw.update', onDrawUpdate)
      map.on('draw.delete', onDrawDelete)

      console.log('✏️ Polygon drawing enabled')
    } catch (error) {
      console.error('Error initializing polygon drawer:', error)
    }

    return () => {
      try {
        const { create, update, delete: del } = handlersRef.current
        if (map && create && update && del) {
          map.off('draw.create', create)
          map.off('draw.update', update)
          map.off('draw.delete', del)
        }
        if (drawRef.current && map.hasControl(drawRef.current)) {
          map.removeControl(drawRef.current)
          drawRef.current = null
        }
      } catch (error) {
        console.warn('Error cleaning up polygon drawer listeners:', error)
      }
    }
  }, [map, setCurrentPolygon, disabled])

  return null
}
