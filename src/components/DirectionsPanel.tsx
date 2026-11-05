import { useDirectionsStore } from '@/stores/directions.store'
import { Navigation, Clock, Compass, X, MapPin } from 'lucide-react'

export const DirectionsPanel = () => {
  const route = useDirectionsStore((state) => state.route)
  const startPoint = useDirectionsStore((state) => state.startPoint)
  const endPoint = useDirectionsStore((state) => state.endPoint)
  const isLoading = useDirectionsStore((state) => state.isLoading)
  const error = useDirectionsStore((state) => state.error)
  const reset = useDirectionsStore((state) => state.reset)

  if (!startPoint || !endPoint) return null

  const distanceKm = route ? (route.distance / 1000).toFixed(1) : '0'
  const durationMin = route ? Math.round(route.duration / 60) : 0

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="text-blue-600" size={20} />
          <h3 className="font-semibold text-blue-900">Directions</h3>
        </div>
        <button
          type="button"
          onClick={reset}
          title="Close directions"
          className="p-1 hover:bg-blue-200 rounded text-blue-600 transition-all"
        >
          <X size={16} />
        </button>
      </div>

      {/* Summary */}
      {route && !error && (
        <div className="space-y-2">
          <div className="bg-white rounded-lg p-3 border-2 border-blue-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Compass size={16} className="text-blue-600" />
                <span className="text-gray-700">Distance:</span>
              </div>
              <span className="font-bold text-blue-700">{distanceKm} km</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Clock size={16} className="text-green-600" />
                <span className="text-gray-700">Duration:</span>
              </div>
              <span className="font-bold text-green-700">{durationMin} min</span>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            <p className="text-xs font-semibold text-gray-700 px-1">Turn-by-turn directions:</p>
            {route.steps && route.steps.map((step, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-3 border border-gray-200 hover:border-blue-300 transition-all text-sm space-y-1"
              >
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-medium">{step.instruction}</p>
                    {step.name && (
                      <p className="text-gray-600 text-xs">
                        <span className="inline-block">on {step.name}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between pl-8 text-xs text-gray-600">
                  <span>{(step.distance / 1000).toFixed(2)} km</span>
                  <span>{Math.round(step.duration / 60)} min</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-6">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
          <span className="ml-2 text-sm font-medium text-blue-600">Calculating route...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-3">
          <p className="text-sm font-semibold text-red-800">⚠️ {error}</p>
          <p className="text-xs text-red-700 mt-1">Try selecting different start/end points</p>
        </div>
      )}

      {/* Points Info */}
      {!route && !isLoading && (
        <div className="bg-white rounded-lg p-3 border-2 border-gray-200 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-700">
            <MapPin size={14} className="text-green-600" />
            <span>Start: {startPoint[0].toFixed(4)}, {startPoint[1].toFixed(4)}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <MapPin size={14} className="text-red-600" />
            <span>End: {endPoint[0].toFixed(4)}, {endPoint[1].toFixed(4)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
