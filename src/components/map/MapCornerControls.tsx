import { Plus, Minus, Crosshair, Globe } from 'lucide-react'
import type { Map } from 'mapbox-gl'

interface MapCornerControlsProps {
  map: Map | null
}

export const MapCornerControls = ({ map }: MapCornerControlsProps) => {
  const handleZoomIn = () => {
    map?.zoomIn()
  }

  const handleZoomOut = () => {
    map?.zoomOut()
  }

  const handleLocate = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords
      map?.flyTo({ center: [longitude, latitude], zoom: 14, duration: 1000 })
    })
  }

  const handleResetView = () => {
    map?.flyTo({ center: [0, 0], zoom: 2, duration: 1000 })
  }

  return (
    <div className="fixed bottom-32 right-6 z-50 pointer-events-auto">
      <div className="flex items-center gap-2 p-2 rounded-full bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg transition-all hover:shadow-xl">
        {/* Zoom In */}
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom in"
          className="p-3 rounded-full transition-all transform hover:-translate-y-0.5 text-slate-600 hover:bg-teal-50"
        >
          <Plus size={22} />
        </button>

        <div className="w-px h-6 bg-slate-200" />

        {/* Zoom Out */}
        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom out"
          className="p-3 rounded-full transition-all transform hover:-translate-y-0.5 text-slate-600 hover:bg-teal-50"
        >
          <Minus size={22} />
        </button>

        <div className="w-px h-6 bg-slate-200" />

        {/* Locate */}
        <button
          type="button"
          onClick={handleLocate}
          title="Go to current location"
          className="p-3 rounded-full transition-all transform hover:-translate-y-0.5 text-slate-600 hover:bg-teal-50"
        >
          <Crosshair size={22} />
        </button>

        <div className="w-px h-6 bg-slate-200" />

        {/* Reset View */}
        <button
          type="button"
          onClick={handleResetView}
          title="Reset to world view"
          className="p-3 rounded-full transition-all transform hover:-translate-y-0.5 text-slate-600 hover:bg-teal-50"
        >
          <Globe size={22} />
        </button>
      </div>
    </div>
  )
}
