import { useEffect } from 'react'
import { useDirectionsStore } from '@/stores/directions.store'
import { useGetDirections } from '@/hooks/useDirections'
import { LocationSearchField } from './LocationSearchField'
import {
  Navigation,
  Repeat2,
  Car,
  Footprints,
  Bike,
  X as XIcon,
  Loader,
  MapPin,
} from 'lucide-react'
import { formatLngLat } from '@/utils/coordinateParser'

interface DirectionsControlProps {
  onClose: () => void
  /** Bias place autocomplete toward the current map view. */
  proximity?: [number, number]
}

export const DirectionsControl = ({ onClose, proximity }: DirectionsControlProps) => {
  const mode = useDirectionsStore((state) => state.mode)
  const profile = useDirectionsStore((state) => state.profile)
  const startPoint = useDirectionsStore((state) => state.startPoint)
  const endPoint = useDirectionsStore((state) => state.endPoint)
  const route = useDirectionsStore((state) => state.route)
  const isLoading = useDirectionsStore((state) => state.isLoading)

  const setEnabled = useDirectionsStore((state) => state.setEnabled)
  const setMode = useDirectionsStore((state) => state.setMode)
  const setProfile = useDirectionsStore((state) => state.setProfile)
  const setStartPoint = useDirectionsStore((state) => state.setStartPoint)
  const setEndPoint = useDirectionsStore((state) => state.setEndPoint)
  const reset = useDirectionsStore((state) => state.reset)

  const getDirections = useGetDirections()

  // Enable map-click point selection while the panel is open; clean up on close.
  useEffect(() => {
    setEnabled(true)
    setMode('select-start')
    return () => reset()
  }, [setEnabled, setMode, reset])

  const handleClose = () => {
    onClose()
  }

  const handleCalculateRoute = async () => {
    if (startPoint && endPoint) {
      await getDirections.mutateAsync({ start: startPoint, end: endPoint, profile })
      setMode('route-ready')
    }
  }

  const handleSwapPoints = () => {
    if (startPoint && endPoint) {
      setStartPoint(endPoint)
      setEndPoint(startPoint)
      getDirections.mutate({ start: endPoint, end: startPoint, profile })
    }
  }

  const profileIcons = {
    driving: <Car size={15} />,
    walking: <Footprints size={15} />,
    cycling: <Bike size={15} />,
  }

  const distanceKm = route ? (route.distance / 1000).toFixed(1) : null
  const durationMin = route ? Math.round(route.duration / 60) : null

  return (
    <div className="dir-panel">
      <div className="dir-panel-header">
        <div className="dir-panel-title">
          <Navigation size={16} />
          <span>Directions</span>
        </div>
        <button type="button" onClick={handleClose} className="dir-panel-close" aria-label="Close directions">
          <XIcon size={16} />
        </button>
      </div>

      <div className="dir-panel-body">
        {/* Start */}
        <div className="dir-field">
          <label className="dir-field-label dir-field-label-start">
            <span className="dir-dot dir-dot-start" /> Start
          </label>
          <LocationSearchField
            placeholder="Search a place or coordinates"
            ariaLabel="Start point"
            showMyLocation
            proximity={proximity}
            onResolve={(lngLat) => {
              setStartPoint(lngLat)
              if (mode === 'select-start') setMode('select-end')
            }}
            onClear={() => setStartPoint(null)}
          />
          {startPoint && (
            <div className="dir-point-chip">
              <MapPin size={12} /> {formatLngLat(startPoint)}
            </div>
          )}
        </div>

        {/* End */}
        <div className="dir-field">
          <label className="dir-field-label dir-field-label-end">
            <span className="dir-dot dir-dot-end" /> Destination
          </label>
          <LocationSearchField
            placeholder="Search a place or coordinates"
            ariaLabel="Destination"
            proximity={proximity}
            onResolve={(lngLat) => setEndPoint(lngLat)}
            onClear={() => setEndPoint(null)}
          />
          {endPoint && (
            <div className="dir-point-chip">
              <MapPin size={12} /> {formatLngLat(endPoint)}
            </div>
          )}
        </div>

        {(!startPoint || !endPoint) && (
          <p className="dir-hint">Search above, or tap the map to set the {!startPoint ? 'start' : 'destination'}.</p>
        )}

        {/* Travel mode */}
        {mode !== 'route-ready' && (
          <div className="dir-profiles">
            {(['driving', 'walking', 'cycling'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProfile(p)}
                className={`dir-profile ${profile === p ? 'active' : ''}`}
              >
                {profileIcons[p]}
                <span className="dir-profile-label">{p}</span>
              </button>
            ))}
          </div>
        )}

        {/* Calculate */}
        {startPoint && endPoint && mode !== 'route-ready' && (
          <button
            type="button"
            onClick={handleCalculateRoute}
            disabled={isLoading}
            className="dir-btn dir-btn-primary"
          >
            {isLoading ? <Loader size={15} className="records-spinner" /> : <Navigation size={15} />}
            {isLoading ? 'Calculating…' : 'Calculate route'}
          </button>
        )}

        {/* Route summary */}
        {route && mode === 'route-ready' && (
          <>
            <div className="dir-summary">
              <div className="dir-summary-item">
                <span className="dir-summary-label">Distance</span>
                <span className="dir-summary-value">{distanceKm} km</span>
              </div>
              <div className="dir-summary-item">
                <span className="dir-summary-label">Duration</span>
                <span className="dir-summary-value">{durationMin} min</span>
              </div>
            </div>

            <button type="button" onClick={handleSwapPoints} className="dir-btn dir-btn-secondary">
              <Repeat2 size={15} /> Reverse route
            </button>

            {route.steps && route.steps.length > 0 && (
              <div className="dir-steps">
                {route.steps.map((step, idx) => (
                  <div key={idx} className="dir-step">
                    <span className="dir-step-num">{idx + 1}</span>
                    <div className="dir-step-body">
                      <p className="dir-step-instruction">{step.instruction}</p>
                      <p className="dir-step-meta">
                        {(step.distance / 1000).toFixed(2)} km · {Math.round(step.duration / 60)} min
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
