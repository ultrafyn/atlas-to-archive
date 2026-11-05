import { useEffect, useState } from 'react'
import type { Map, MapMouseEvent } from 'mapbox-gl'

interface CoordinateDisplayProps {
  map: Map | null
  inline?: boolean
}

export const CoordinateDisplay = ({ map, inline = false }: CoordinateDisplayProps) => {
  const [coords, setCoords] = useState<{ lng: number; lat: number } | null>(null)
  const [zoom, setZoom] = useState(0)

  useEffect(() => {
    if (!map) return

    const handleMouseMove = (e: MapMouseEvent) => {
      setCoords({
        lng: parseFloat(e.lngLat.lng.toFixed(4)),
        lat: parseFloat(e.lngLat.lat.toFixed(4))
      })
    }

    const handleZoom = () => {
      setZoom(Math.round(map.getZoom() * 10) / 10)
    }

    map.on('mousemove', handleMouseMove)
    map.on('zoom', handleZoom)

    // Initialize zoom by triggering zoom handler
    handleZoom()

    return () => {
      map.off('mousemove', handleMouseMove)
      map.off('zoom', handleZoom)
    }
  }, [map])

  if (!coords && !inline) return null

  if (inline) {
    return (
      <div className="bg-white border-2 border-cyan-300 rounded-lg p-3 space-y-2">
        <div className="text-xs">
          <span className="text-gray-600">📍 Coordinates:</span>
          <div className="text-cyan-600 font-mono font-bold text-sm">{coords ? `${coords.lng.toFixed(4)}, ${coords.lat.toFixed(4)}` : '0, 0'}</div>
        </div>
        <div className="text-xs">
          <span className="text-gray-600">🔍 Zoom Level:</span>
          <span className="text-cyan-600 font-bold text-sm"> {zoom}x</span>
        </div>
      </div>
    )
  }

  if (!coords) return null

  return (
    <div className="absolute bottom-32 right-4 z-30 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg border border-gray-700 font-mono text-sm">
      <div className="flex flex-col gap-1">
        <div>
          <span className="text-gray-400">📍 Coordinates:</span>
          <div className="text-yellow-400 font-bold">{coords.lng}, {coords.lat}</div>
        </div>
        <div>
          <span className="text-gray-400">🔍 Zoom:</span>
          <span className="text-cyan-400 font-bold"> {zoom}x</span>
        </div>
      </div>
    </div>
  )
}
