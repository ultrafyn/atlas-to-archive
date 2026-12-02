import { useState } from 'react'
import { MapPin, Navigation, Loader, X, Play } from 'lucide-react'
import { useDirectionsToLocation } from '@/hooks/useDirectionsTo'
import { useNavigate } from '@/lib/router-compat'
import { useDirectionsStore } from '@/stores/directions.store'
import { LocationSearchField } from '@/components/map/LocationSearchField'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

interface DirectionsToLocationProps {
  title: string
  latitude: number
  longitude: number
}

type Stage = 'input' | 'ready'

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
  const route = useDirectionsStore((state) => state.route)
  const navigate = useNavigate()
  const { getDirectionsTo } = useDirectionsToLocation()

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

  // Transfer the prepared route to the map, which owns the GPS watcher.
  const handleStartJourney = () => {
    useDirectionsStore.getState().startJourney(title)
    if (useDirectionsStore.getState().journeyActive) navigate('/map')
  }

  const handleReset = () => {
    setStage('input')
    setStartCoords(null)
    setStartLabel('')
    useDirectionsStore.getState().reset()
  }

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

            <Button
              type="button"
              onClick={handleStartJourney}
              className="w-full"
            >
              <Play size={16} />
              Start Journey
            </Button>

            <button
              type="button"
              onClick={handleReset}
              className="directions-to-location-btn directions-to-location-btn-secondary"
            >
              Change Route
            </button>
          </>
        )}


      </div>
    </div>
  )
}
