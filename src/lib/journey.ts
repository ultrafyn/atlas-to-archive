/** Within this straight-line distance of the land we tell the user they have arrived. */
export const ARRIVAL_RADIUS_KM = 0.05

/** Straight-line (great-circle) distance in km between the traveller and the land. */
export function distanceToDestinationKm(
  from: { lat: number; lon: number },
  to: { lat: number; lon: number }
): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(to.lat - from.lat)
  const dLon = rad(to.lon - from.lon)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
