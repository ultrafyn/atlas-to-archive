import type { Map } from 'mapbox-gl'
import { Navigation } from 'lucide-react'

interface StreetViewButtonProps {
  map: Map | null
}

export const StreetViewButton = ({ map }: StreetViewButtonProps) => {
  const openStreetView = () => {
    if (!map) return

    const center = map.getCenter()
    const lat = center.lat.toFixed(6)
    const lng = center.lng.toFixed(6)

    const simpleStreetViewUrl = `https://www.google.com/maps/place/${lat},${lng}/@${lat},${lng},3a,75y,0h,90t/data=!3m4!1e1!3m2!1s0x0:0x0!2e0!4m6!3m5!1s0x0:0x0!7e2!0x0:0x0`

    window.open(simpleStreetViewUrl, '_blank')
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-3 rounded-lg border-2 border-blue-200 space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Navigation size={18} className="text-blue-600" />
        <h3 className="font-semibold text-blue-900 text-sm">Street View</h3>
      </div>
      <button
        type="button"
        onClick={openStreetView}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white py-2 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-md"
        title="Open Street View at current map location"
      >
        <Navigation size={16} />
        View Street Level
      </button>
      <p className="text-xs text-blue-700 p-2 bg-white/60 rounded border border-blue-200">
        View street-level imagery of the current map location in Google Maps
      </p>
    </div>
  )
}
