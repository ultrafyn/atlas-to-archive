import { getMapboxToken } from '@/lib/runtime-config'
/**
 * Place search via the Mapbox Search Box API (suggest + retrieve).
 *
 * This replaces the legacy Geocoding v5 endpoint, which ignored proximity and
 * returned broad, worldwide results. Search Box returns specific POIs, streets
 * and addresses and respects the `proximity` bias, so users get the actual
 * place they searched for.
 */

export interface PlaceSuggestion {
  id: string // mapbox_id, used to retrieve coordinates
  name: string // primary label, e.g. "Wuse Market Road"
  full: string // context, e.g. "Abuja Municipal, FCT, Nigeria"
  featureType?: string
}

export interface ResolvedPlace {
  lngLat: [number, number]
  label: string
}

const SEARCH_BOX = 'https://api.mapbox.com/search/searchbox/v1'

// One session token spans a series of suggest calls + a single retrieve
// (Mapbox bills per session). Rotate it after each successful retrieve.
let sessionToken = ''
function getSession(): string {
  if (!sessionToken) {
    sessionToken = crypto?.randomUUID ? crypto.randomUUID() : `s-${Date.now()}-${Math.random()}`
  }
  return sessionToken
}
function rotateSession(): void {
  sessionToken = crypto?.randomUUID ? crypto.randomUUID() : `s-${Date.now()}-${Math.random()}`
}

/** Autocomplete: return place suggestions (no coordinates yet). */
export async function suggestPlaces(
  query: string,
  options: { proximity?: [number, number]; limit?: number } = {}
): Promise<PlaceSuggestion[]> {
  const token = getMapboxToken()
  if (!query.trim() || !token) return []

  const params = new URLSearchParams({
    q: query,
    access_token: token,
    session_token: getSession(),
    limit: String(options.limit ?? 6),
  })
  if (options.proximity) {
    params.set('proximity', `${options.proximity[0]},${options.proximity[1]}`)
  }

  try {
    const res = await fetch(`${SEARCH_BOX}/suggest?${params.toString()}`)
    const data = await res.json()
    return (data.suggestions || []).map((s: Record<string, string>) => ({
      id: s.mapbox_id,
      name: s.name,
      full: s.place_formatted || s.full_address || s.address || '',
      featureType: s.feature_type,
    }))
  } catch {
    return []
  }
}

/** Resolve a suggestion id to coordinates + a display label. */
export async function retrievePlace(id: string): Promise<ResolvedPlace | null> {
  const token = getMapboxToken()
  if (!id || !token) return null

  const params = new URLSearchParams({ access_token: token, session_token: getSession() })
  try {
    const res = await fetch(`${SEARCH_BOX}/retrieve/${id}?${params.toString()}`)
    const data = await res.json()
    const feature = data.features?.[0]
    if (!feature?.geometry?.coordinates) return null
    rotateSession()
    const name = feature.properties?.name || ''
    const ctx = feature.properties?.place_formatted || ''
    return {
      lngLat: feature.geometry.coordinates as [number, number],
      label: ctx && ctx !== name ? `${name}, ${ctx}` : name,
    }
  } catch {
    return null
  }
}

/** One-shot: resolve a free-text query to the single best place. */
export async function searchFirstPlace(
  query: string,
  proximity?: [number, number]
): Promise<ResolvedPlace | null> {
  const suggestions = await suggestPlaces(query, { proximity, limit: 1 })
  if (!suggestions[0]) return null
  return retrievePlace(suggestions[0].id)
}
