import { useState, useEffect, useCallback, useRef } from 'react'
import { MapPin, Navigation, Loader, AlertCircle, X, Play, Square } from 'lucide-react'
import { useDirectionsToLocation } from '@/hooks/useDirectionsTo'
import { useLocationTracking } from '@/hooks/useLocationTracking'
import { useDirectionsStore } from '@/stores/directions.store'
import { LocationSearchField } from '@/components/map/LocationSearchField'
import { toast } from 'sonner'
import { distanceToDestinationKm, ARRIVAL_RADIUS_KM } from '@/lib/journey'

interface DirectionsToLocationProps {
  title: string
  latitude: number
  longitude: number
}

type Stage = 'input' | 'ready' | 'tracking'

export const DirectionsToLocation = ({
  title,
  latitude,
  longitude,
}: DirectionsToLocationProps) => {
  const [stage, setStage] = useState<Stage>('input')
  const [startCoords, setStartCoords] = useState<[number, number] | null>(null)
  const [startLabel, setStartLabel] = useState('')
  const [profile, setProfile] = useState<'driving' | 'walking' | 'cycling'>('driving')
  const [isLoading, setIsLoading] = useState(false)
  const [currentPos, setCurrentPos] = useState<{ lat: number; lon: number } | null>(null)

  const route = useDirectionsStore((state) => state.route)
  const setCurrentUserPosition = useDirectionsStore((state) => state.setCurrentUserPosition)

  const [arrived, setArrived] = useState(false)

  const lastFixAt = useRef(0)

  const handleLocationUpdate = useCallback((location: { latitude: number; longitude: number }) => {
    lastFixAt.current = Date.now()
    setCurrentPos({ lat: location.latitude, lon: location.longitude })
  }, [])

  const handleTrackingError = useCallback((error: GeolocationPositionError) => {
    // Brief GPS dropouts are normal while moving; only warn when no recent fix.
    if (error.code !== 1 && Date.now() - lastFixAt.current < 60000) return
    toast.error(
      error.code === 1
        ? 'Location access is blocked. Allow location for this site to track your journey.'
        : 'Could not get your location. Check that GPS is on and try again.'
    )
  }, [])

  const { getDirectionsTo } = useDirectionsToLocation()
  const { startTracking, stopTracking } = useLocationTracking(false, handleLocationUpdate, handleTrackingError)

  // Get directions and prepare for journey
  const handleGetDirections = async () => {
    if (!startCoords) {
      toast.error('Please choose a start location (search a place or enter coordinates)')
      return
    }

    setIsLoading(true)
    try {
      const result = await getDirectionsTo({
        name: title,
        lat: latitude,
        lon: longitude,
        profile,
        start: startCoords,
      })

      if (result.success) {
        setStage('ready')
        toast.success('Route ready. Click "Start Journey" to begin tracking')
      } else {
        toast.error(result.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Start the journey with live tracking
  const handleStartJourney = () => {
    setArrived(false)
    setCurrentPos(null)
    startTracking()
    setStage('tracking')
    toast.success('Journey started - tracking your location')
  }

  // Stop tracking
  const handleStopJourney = () => {
    stopTracking()
    setStage('ready')
    toast.info('Journey stopped')
  }

  // Reset directions
  const handleReset = () => {
    setStage('input')
    setStartCoords(null)
    setStartLabel('')
    setCurrentPos(null)
    stopTracking()
    useDirectionsStore.getState().reset()
  }

  const remainingKm = currentPos
    ? distanceToDestinationKm(currentPos, { lat: latitude, lon: longitude })
    : null

  useEffect(() => {
    if (stage === 'tracking' && remainingKm !== null && remainingKm <= ARRIVAL_RADIUS_KM && !arrived) {
      setArrived(true)
      toast.success(`You have arrived at ${title}`)
    }
  }, [stage, remainingKm, arrived, title])

  // Sync current position to directions store for map flyTo
  useEffect(() => {
    setCurrentUserPosition(currentPos)
  }, [currentPos, setCurrentUserPosition])

  const profileLabels = {
    driving: 'Driving',
    walking: 'Walking',
    cycling: 'Cycling',
  }

  const distanceKm = route ? (route.distance / 1000).toFixed(1) : '0'
  const durationMin = route ? Math.round(route.duration / 60) : 0

  return (
    <div className="directions-to-location">
      <div className="directions-to-location-header">
        <div className="directions-to-location-icon">
          <Navigation size={18} />
        </div>
        <h3 className="directions-to-location-title">Get Directions</h3>
        {stage !== 'input' && (
          <button
            type="button"
            onClick={handleReset}
            className="directions-to-location-close"
            title="Reset"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="directions-to-location-content">
        {/* INPUT STAGE */}
        {stage === 'input' && (
          <>
            {/* Start Location — search a place or enter coordinates */}
            <div className="directions-to-location-input-group">
              <label className="directions-to-location-label">Start Location</label>
              <LocationSearchField
                placeholder="Search a place or enter coordinates"
                ariaLabel="Start location"
                showMyLocation
                disabled={isLoading}
                onResolve={(lngLat, label) => {
                  setStartCoords(lngLat)
                  setStartLabel(label)
                }}
                onClear={() => {
                  setStartCoords(null)
                  setStartLabel('')
                }}
              />
              <p className="directions-to-location-hint">
                e.g. “Makurdi” or 8.5233, 7.7006
              </p>
            </div>

            {/* End Destination */}
            <div className="directions-to-location-input-group">
              <label className="directions-to-location-label">Destination</label>
              <div className="directions-to-location-location">
                <MapPin size={16} />
                <span className="directions-to-location-location-name">{title}</span>
                <span className="directions-to-location-location-coords">
                  {longitude.toFixed(6)}, {latitude.toFixed(6)}
                </span>
              </div>
            </div>

            {/* Travel Mode */}
            <div className="directions-to-location-profile">
              <label className="directions-to-location-label">Travel Mode</label>
              <div className="directions-to-location-profiles">
                {(Object.keys(profileLabels) as Array<'driving' | 'walking' | 'cycling'>).map(
                  (mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setProfile(mode)}
                      className={`directions-to-location-profile-btn ${
                        profile === mode ? 'active' : ''
                      }`}
                      disabled={isLoading}
                    >
                      {profileLabels[mode]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Get Directions Button */}
            <button
              type="button"
              onClick={handleGetDirections}
              disabled={isLoading || !startCoords}
              className="directions-to-location-btn"
            >
              {isLoading ? (
                <>
                  <Loader size={16} className="directions-to-location-btn-spinner" />
                  Calculating Route...
                </>
              ) : (
                <>
                  <Navigation size={16} />
                  Get Directions
                </>
              )}
            </button>
          </>
        )}

        {/* READY STAGE */}
        {stage === 'ready' && route && (
          <>
            <div className="directions-to-location-route-info">
              <div className="directions-to-location-route-item">
                <span className="directions-to-location-route-label">Distance</span>
                <span className="directions-to-location-route-value">{distanceKm} km</span>
              </div>
              <div className="directions-to-location-route-item">
                <span className="directions-to-location-route-label">Duration</span>
                <span className="directions-to-location-route-value">{durationMin} min</span>
              </div>
            </div>

            <div className="directions-to-location-route-summary">
              <p className="directions-to-location-route-from">
                From: {startLabel}
              </p>
              <p className="directions-to-location-route-to">
                To: {title}
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartJourney}
              className="directions-to-location-btn directions-to-location-btn-start"
            >
              <Play size={16} />
              Start Journey
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="directions-to-location-btn directions-to-location-btn-secondary"
            >
              Change Route
            </button>
          </>
        )}

        {/* TRACKING STAGE */}
        {stage === 'tracking' && route && (
          <>
            <div className="directions-to-location-tracking-active">
              <div className="directions-to-location-tracking-indicator">
                <span className="directions-to-location-tracking-pulse"></span>
                <span className="directions-to-location-tracking-text">
                  {arrived ? 'You have arrived' : currentPos ? 'Tracking Active' : 'Finding your location…'}
                </span>
              </div>
            </div>

            <div className="directions-to-location-route-info">
              <div className="directions-to-location-route-item">
                <span className="directions-to-location-route-label">Route</span>
                <span className="directions-to-location-route-value">{distanceKm} km · {durationMin} min</span>
              </div>
              <div className="directions-to-location-route-item">
                <span className="directions-to-location-route-label">Remaining</span>
                <span className="directions-to-location-route-value">
                  {remainingKm === null ? '—' : remainingKm < 1 ? `${Math.round(remainingKm * 1000)} m` : `${remainingKm.toFixed(1)} km`}
                </span>
              </div>
            </div>

            {currentPos && (
              <div className="directions-to-location-current-pos">
                <p className="directions-to-location-current-pos-label">Your Location:</p>
                <p className="directions-to-location-current-pos-coords">
                  {currentPos.lon.toFixed(6)}, {currentPos.lat.toFixed(6)}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleStopJourney}
              className="directions-to-location-btn directions-to-location-btn-stop"
            >
              <Square size={16} />
              Stop Journey
            </button>

            <p className="directions-to-location-note">
              <AlertCircle size={14} />
              Route displayed on map with live tracking enabled
            </p>
          </>
        )}
      </div>
    </div>
  )
}
