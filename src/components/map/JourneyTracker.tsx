import { useCallback, useEffect, useRef, useState } from 'react'
import mapboxgl, { type Map } from 'mapbox-gl'
import { Navigation, Square } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useLocationTracking, type LocationUpdate } from '@/hooks/useLocationTracking'
import { useDirectionsStore } from '@/stores/directions.store'
import { ARRIVAL_RADIUS_KM, distanceToDestinationKm } from '@/lib/journey'

export function JourneyTracker({ map }: { map: Map | null }) {
  const active = useDirectionsStore(state => state.journeyActive)
  const destination = useDirectionsStore(state => state.destinationName)
  const end = useDirectionsStore(state => state.endPoint)
  const route = useDirectionsStore(state => state.route)
  const position = useDirectionsStore(state => state.currentUserPosition)
  const setPosition = useDirectionsStore(state => state.setCurrentUserPosition)
  const stop = useDirectionsStore(state => state.stopJourney)
  const lastFixAt = useRef(0)
  const arrivalAnnounced = useRef(false)
  const marker = useRef<mapboxgl.Marker | null>(null)
  const [locationError, setLocationError] = useState('')

  const update = useCallback((location: LocationUpdate) => {
    lastFixAt.current = Date.now()
    setLocationError('')
    setPosition({ lat: location.latitude, lon: location.longitude })
  }, [setPosition])
  const error = useCallback((failure: GeolocationPositionError) => {
    if (failure.code !== 1 && Date.now() - lastFixAt.current < 60000) return
    const message = failure.code === 1
      ? 'Location access is blocked. Allow location for this site to track your journey.'
      : 'Could not get your location. Check that GPS is on and try again.'
    setLocationError(message)
    toast.error(message)
  }, [])
  useLocationTracking(active, update, error)

  useEffect(() => {
    arrivalAnnounced.current = false
    lastFixAt.current = 0
    setLocationError('')
  }, [active])

  const remaining = position && end
    ? distanceToDestinationKm(position, { lat: end[1], lon: end[0] }) : null
  const arrived = remaining !== null && remaining <= ARRIVAL_RADIUS_KM
  useEffect(() => {
    if (active && arrived && !arrivalAnnounced.current) {
      arrivalAnnounced.current = true
      toast.success(`You have arrived at ${destination}`)
    }
  }, [active, arrived, destination])

  useEffect(() => {
    if (!map || !active) return
    marker.current = new mapboxgl.Marker().setLngLat(map.getCenter()).addTo(map)
    marker.current.getElement().hidden = true
    return () => {
      marker.current?.remove()
      marker.current = null
    }
  }, [map, active])
  useEffect(() => {
    if (!map || !active || !position) return
    marker.current?.setLngLat([position.lon, position.lat])
    if (marker.current) marker.current.getElement().hidden = false
    map.easeTo({ center: [position.lon, position.lat], zoom: 16, duration: 800 })
  }, [map, active, position])

  if (!active || !route) return null
  return (
    <section aria-label="Active journey" className="dashboard-modern fixed bottom-4 left-4 right-20 z-40 border border-border bg-card p-4 text-card-foreground shadow-lg rounded-lg sm:left-auto sm:right-20 sm:w-80">
      <div className="flex items-start gap-2">
        <Navigation className="mt-1 size-5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h2 className="text-base font-semibold break-words">{destination}</h2>
          <p role="status" className="text-sm text-muted-foreground">
            {locationError || (arrived ? 'You have arrived' : position ? 'Tracking Active' : 'Finding your location…')}
          </p>
        </div>
      </div>
      <div className="my-3 flex justify-between gap-3 text-sm">
        <span>{(route.distance / 1000).toFixed(1)} km · {Math.round(route.duration / 60)} min</span>
        <span aria-label="Remaining distance">{remaining === null ? '—' : remaining < 1 ? `${Math.round(remaining * 1000)} m` : `${remaining.toFixed(1)} km`} remaining</span>
      </div>
      <Button variant="destructive" className="w-full" onClick={() => { stop(); toast.info('Journey stopped') }}>
        <Square /> Stop Journey
      </Button>
    </section>
  )
}