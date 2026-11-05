export interface PolygonCenter {
  lat: number
  lon: number
}

export function calculatePolygonCenter(coordinates: number[][]): PolygonCenter {
  let centerLat = 0
  let centerLon = 0
  coordinates.forEach((coord: number[]) => {
    centerLon += coord[0]
    centerLat += coord[1]
  })
  centerLon /= coordinates.length
  centerLat /= coordinates.length
  return { lat: centerLat, lon: centerLon }
}

export function calculatePolygonArea(coordinates: number[][]): number {
  let area = 0
  for (let i = 0; i < coordinates.length - 1; i++) {
    const [lon1, lat1] = coordinates[i]
    const [lon2, lat2] = coordinates[i + 1]
    area += (lon2 - lon1) * (lat2 + lat1)
  }
  const R = 6371000
  return Math.abs(area) * R * R / 2
}

export function formatArea(areaSqm: number): string {
  return areaSqm < 1000000
    ? `${(areaSqm / 10000).toFixed(2)} ha`
    : `${(areaSqm / 1000000).toFixed(2)} km²`
}
