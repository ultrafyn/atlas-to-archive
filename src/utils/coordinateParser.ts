// DMS format: 7°42'2" N 8°31'24" E or 7°42'2"N 8°31'24"E
const DMS_REGEX = /(\d+)°(\d+)'([\d.]+)"([NSEW])\s*(\d+)°(\d+)'([\d.]+)"([NSEW])/i

// Decimal format: 7.7005, 8.5233 or 7.7005 8.5233
const DECIMAL_REGEX = /^([-+]?\d+\.?\d*)[,\s]+([-+]?\d+\.?\d*)$/

export function parseCoordinates(input: string): [number, number] | null {
  const cleaned = input.trim()

  // Try DMS format first
  const dmsMatch = cleaned.match(DMS_REGEX)
  if (dmsMatch) {
    return parseDMSFormat(dmsMatch)
  }

  // Try decimal format
  const decimalMatch = cleaned.match(DECIMAL_REGEX)
  if (decimalMatch) {
    return parseDecimalFormat(decimalMatch)
  }

  return null
}

function parseDMSFormat(match: RegExpMatchArray): [number, number] | null {
  try {
    const [
      ,
      lat_deg,
      lat_min,
      lat_sec,
      lat_dir,
      lon_deg,
      lon_min,
      lon_sec,
      lon_dir
    ] = match

    // Convert to decimal degrees
    let latitude =
      parseFloat(lat_deg) + parseFloat(lat_min) / 60 + parseFloat(lat_sec) / 3600

    let longitude =
      parseFloat(lon_deg) + parseFloat(lon_min) / 60 + parseFloat(lon_sec) / 3600

    // Apply direction
    if (lat_dir.toUpperCase() === 'S') latitude = -latitude
    if (lon_dir.toUpperCase() === 'W') longitude = -longitude

    // Validate ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return null
    }

    return [latitude, longitude]
  } catch {
    return null
  }
}

function parseDecimalFormat(match: RegExpMatchArray): [number, number] | null {
  try {
    const [, lat_str, lon_str] = match
    const latitude = parseFloat(lat_str)
    const longitude = parseFloat(lon_str)

    // Validate ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return null
    }

    return [latitude, longitude]
  } catch {
    return null
  }
}

/**
 * Convert decimal coordinates to DMS format for display
 */
export function decimalToDMS(latitude: number, longitude: number): string {
  const latDMS = decimalDegToDMS(latitude, latitude >= 0 ? 'N' : 'S')
  const lonDMS = decimalDegToDMS(longitude, longitude >= 0 ? 'E' : 'W')
  return `${latDMS} ${lonDMS}`
}

function decimalDegToDMS(value: number, direction: string): string {
  const absValue = Math.abs(value)
  const degrees = Math.floor(absValue)
  const minutes = Math.floor((absValue - degrees) * 60)
  const seconds = (((absValue - degrees) * 60 - minutes) * 60).toFixed(2)

  return `${degrees}°${minutes}'${seconds}"${direction}`
}

/**
 * Smart, map-ready coordinate parser for the search bar.
 *
 * Returns coordinates as [lng, lat] (GeoJSON / Mapbox order) so the result can
 * be passed straight to map.flyTo({ center }) and the search store.
 *
 * Accepts:
 *  - Decimal pairs: "7.7005, 8.5233", "7.7005 8.5233", "(7.7005, 8.5233)"
 *  - DMS in any order: `7°42'2"N 8°31'24"E` or `8°31'24"E 7°42'2"N`
 *  - Auto-detects lat,lng vs lng,lat when one value is out of latitude range
 *    (|value| > 90 can only be a longitude); otherwise assumes lat,lng.
 */
export function parseToLngLat(input: string): [number, number] | null {
  if (!input) return null
  const s = input
    .trim()
    .replace(/[()[\]]/g, ' ')
    .replace(/−/g, '-') // unicode minus
    .replace(/\s+/g, ' ')
    .trim()
  if (!s) return null

  // 1) DMS with N/S/E/W markers (order-independent).
  const dms = parseDMSToLngLat(s)
  if (dms) return dms

  // 2) Decimal pair separated by comma, semicolon or whitespace.
  const match = s.match(/^([+-]?\d+(?:\.\d+)?)\s*[,;\s]\s*([+-]?\d+(?:\.\d+)?)$/)
  if (match) {
    const a = parseFloat(match[1])
    const b = parseFloat(match[2])
    let lat: number
    let lng: number
    if (Math.abs(a) > 90 && Math.abs(b) <= 90) {
      // First value can't be a latitude -> input is lng, lat.
      lng = a
      lat = b
    } else if (Math.abs(b) > 90 && Math.abs(a) <= 90) {
      lat = a
      lng = b
    } else {
      // Ambiguous -> assume the common "lat, lng" human convention.
      lat = a
      lng = b
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
    return [lng, lat]
  }

  return null
}

function parseDMSToLngLat(s: string): [number, number] | null {
  const re =
    /(\d+(?:\.\d+)?)\s*°\s*(?:(\d+(?:\.\d+)?)\s*['′]\s*)?(?:(\d+(?:\.\d+)?)\s*["″]?\s*)?([NSEW])/gi
  let match: RegExpExecArray | null
  let lat: number | null = null
  let lng: number | null = null
  let count = 0
  while ((match = re.exec(s)) !== null) {
    count++
    const deg = parseFloat(match[1])
    const min = match[2] ? parseFloat(match[2]) : 0
    const sec = match[3] ? parseFloat(match[3]) : 0
    const dir = match[4].toUpperCase()
    let value = deg + min / 60 + sec / 3600
    if (dir === 'S' || dir === 'W') value = -value
    if (dir === 'N' || dir === 'S') lat = value
    else lng = value
  }
  if (count >= 2 && lat !== null && lng !== null) {
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
    return [lng, lat]
  }
  return null
}

/** Format a [lng, lat] pair as a human-readable "lat, lng" label. */
export function formatLngLat([lng, lat]: [number, number], digits = 5): string {
  return `${lat.toFixed(digits)}, ${lng.toFixed(digits)}`
}

export function validateCoordinatePair(start: [number, number], end: [number, number]): boolean {
  return !!start && !!end && start[0] !== end[0] && start[1] !== end[1]
}

export function calculateDistance(start: [number, number], end: [number, number]): number {
  const [lon1, lat1] = start
  const [lon2, lat2] = end
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
