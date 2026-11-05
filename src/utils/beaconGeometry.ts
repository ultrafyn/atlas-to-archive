import type { FeatureCollection, Point, LineString } from 'geojson'
import type { BeaconPoint } from '@/stores/beaconPolygon.store'

/**
 * Validate a coordinate pair (latitude and longitude)
 * @param lat Latitude value (-90 to 90)
 * @param lon Longitude value (-180 to 180)
 * @returns true if both coordinates are valid
 */
export function isValidCoordinatePair(lat: number, lon: number): boolean {
  if (isNaN(lat) || isNaN(lon)) {
    return false
  }
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
}

/**
 * Check if a coordinate already exists in the beacon list
 * @param lat Latitude
 * @param lon Longitude
 * @param existingBeacons Array of existing beacon points
 * @returns true if duplicate found
 */
export function isDuplicateCoordinate(
  lat: number,
  lon: number,
  existingBeacons: BeaconPoint[]
): boolean {
  return existingBeacons.some(
    (b) =>
      Math.abs(b.latitude - lat) < 0.0001 && Math.abs(b.longitude - lon) < 0.0001
  )
}

/**
 * Get error message for invalid coordinate
 * @param lat Latitude value
 * @param lon Longitude value
 * @returns Error message string or empty string if valid
 */
export function getCoordinateErrorMessage(lat: number, lon: number): string {
  if (isNaN(lat)) {
    return 'Latitude must be a valid number'
  }
  if (isNaN(lon)) {
    return 'Longitude must be a valid number'
  }
  if (lat < -90 || lat > 90) {
    return 'Latitude must be between -90 and 90'
  }
  if (lon < -180 || lon > 180) {
    return 'Longitude must be between -180 and 180'
  }
  return ''
}

/**
 * Create a closed ring for polygon (GeoJSON [lon, lat] format)
 * The ring is closed by duplicating the first coordinate at the end
 * @param beacons Array of beacon points in [lat, lon] format
 * @returns Closed ring in [lon, lat] format
 */
export function createClosedRing(beacons: BeaconPoint[]): [number, number][] {
  if (beacons.length < 3) {
    return []
  }

  const ring: [number, number][] = []

  // Add all beacons as [lon, lat]
  beacons.forEach((b) => {
    ring.push([b.longitude, b.latitude])
  })

  // Close the ring by adding the first coordinate again
  ring.push([beacons[0].longitude, beacons[0].latitude])

  return ring
}

/**
 * Convert beacons to GeoJSON FeatureCollection for visualization
 * Includes both the connecting line and beacon points
 * @param beacons Array of beacon points
 * @returns GeoJSON FeatureCollection
 */
export function beaconsToFeatureCollection(beacons: BeaconPoint[]): FeatureCollection {
  const features: any[] = []

  // Add connecting line if 2 or more beacons
  if (beacons.length >= 2) {
    const lineCoordinates = beacons.map((b) => [b.longitude, b.latitude])
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: lineCoordinates,
      } as LineString,
      properties: { type: 'line' },
    })
  }

  // Add point markers for each beacon
  beacons.forEach((b) => {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [b.longitude, b.latitude],
      } as Point,
      properties: {
        type: 'point',
        label: b.order.toString(),
        order: b.order,
      },
    })
  })

  return {
    type: 'FeatureCollection',
    features,
  }
}

/**
 * Format coordinates for display
 * @param lat Latitude
 * @param lon Longitude
 * @returns Formatted coordinate string
 */
export function formatCoordinates(lat: number, lon: number): string {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`
}
