import { useState, useEffect, useRef, useCallback } from 'react'
import type { Map } from 'mapbox-gl'
import { Search, AlertCircle, MapPin, Menu, Clock, Crosshair } from 'lucide-react'
import { useSearchStore } from '@/stores/search.store'
import { parseToLngLat, formatLngLat } from '@/utils/coordinateParser'
import { suggestPlaces, retrievePlace, searchFirstPlace, type PlaceSuggestion } from '@/utils/geocode'
import { SearchSuggestionsList } from './SearchSuggestionsList'

interface SearchBarProps {
  map: Map | null
  onMenuClick?: () => void
}

const COORD_ZOOM = 16 // close enough to see an individual plot
const PLACE_ZOOM = 16

export const SearchBar = ({ map, onMenuClick }: SearchBarProps) => {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [focused, setFocused] = useState(false)
  const { setSearchResult, addRecentSearch, recentSearches } = useSearchStore()

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const proximity = (): [number, number] | undefined => {
    if (!map) return undefined
    const c = map.getCenter()
    return [c.lng, c.lat]
  }

  const goToResult = useCallback(
    (lngLat: [number, number], placeName: string, zoom: number) => {
      map?.flyTo({ center: lngLat, zoom, duration: 1500 })
      setSearchResult(lngLat, placeName)
      addRecentSearch(lngLat, placeName)
      setInput('')
      setSuggestions([])
      setActiveIndex(-1)
      setFocused(false)
    },
    [map, setSearchResult, addRecentSearch]
  )

  const fetchSuggestions = useCallback(async (query: string) => {
    if (parseToLngLat(query)) {
      setSuggestions([]) // it's a coordinate; no autocomplete
      return
    }
    const results = await suggestPlaces(query, { proximity: proximity() })
    setSuggestions(results)
    setActiveIndex(-1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (input.trim().length <= 2) {
      setSuggestions([])
      return
    }
    debounceRef.current = setTimeout(() => fetchSuggestions(input), 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [input, fetchSuggestions])

  const selectSuggestion = async (s: PlaceSuggestion) => {
    const place = await retrievePlace(s.id)
    if (place) {
      goToResult(place.lngLat, place.label, PLACE_ZOOM)
    } else {
      setError('Could not load that place')
    }
  }

  const runSearch = async () => {
    if (!input.trim() || !map) return
    setError('')

    // 1) Coordinates first (decimal or DMS, any order).
    const coords = parseToLngLat(input)
    if (coords) {
      goToResult(coords, formatLngLat(coords), COORD_ZOOM)
      return
    }

    // 2) Otherwise resolve the best matching place.
    const place = await searchFirstPlace(input, proximity())
    if (place) {
      goToResult(place.lngLat, place.label, PLACE_ZOOM)
    } else {
      setError('No matching place or coordinate found')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      selectSuggestion(suggestions[activeIndex])
      return
    }
    runSearch()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Escape') {
      setSuggestions([])
      setActiveIndex(-1)
    }
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Location is not available on this device')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        goToResult([longitude, latitude], `My location (${formatLngLat([longitude, latitude])})`, COORD_ZOOM)
      },
      () => setError('Could not get your location')
    )
  }

  const showRecents = focused && input.trim() === '' && recentSearches.length > 0

  return (
    <div className="floating-search-bar">
      <form onSubmit={handleSubmit} className="coordinate-search-form">
        <div className="coordinate-search-input-wrapper">
          <button type="button" title="Open menu" onClick={onMenuClick} className="coordinate-search-menu-btn">
            <Menu size={20} />
          </button>
          <Search size={20} className="coordinate-search-icon" />
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setError('')
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            onKeyDown={handleKeyDown}
            placeholder="Search a place or coordinates (e.g. 7.7005, 8.5233)"
            className="coordinate-search-input"
            autoComplete="off"
            aria-label="Search a place or coordinates"
          />
          <button
            type="button"
            title="Go to my current location"
            onClick={useMyLocation}
            className="coordinate-search-location-btn"
          >
            <Crosshair size={18} />
          </button>
        </div>

        {/* Place autocomplete */}
        {suggestions.length > 0 && (
          <SearchSuggestionsList suggestions={suggestions} onSelect={selectSuggestion} activeIndex={activeIndex} />
        )}

        {/* Recent searches (when the box is empty) */}
        {showRecents && (
          <div className="search-suggestions-list">
            <div className="search-recent-header">
              <Clock size={13} /> Recent
            </div>
            {recentSearches.map((r, idx) => (
              <button
                key={idx}
                type="button"
                className="search-suggestion-item"
                onMouseDown={(e) => {
                  e.preventDefault()
                  goToResult(r.coordinates, r.placeName, PLACE_ZOOM)
                }}
              >
                <div className="search-suggestion-text">
                  <MapPin size={12} className="search-recent-pin" /> {r.placeName}
                </div>
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="coordinate-search-error">
            <AlertCircle size={14} />
            {error}
          </div>
        )}
      </form>
    </div>
  )
}

export const CoordinateSearch = SearchBar
