import { useState, useEffect, useRef, useCallback } from 'react'
import { Crosshair, X, Loader, Search } from 'lucide-react'
import { parseToLngLat, formatLngLat } from '@/utils/coordinateParser'
import { suggestPlaces, retrievePlace, type PlaceSuggestion } from '@/utils/geocode'

interface Props {
  placeholder?: string
  /** Pre-fill the field with a label (e.g. an already-known place name). */
  initialText?: string
  /** Called when a coordinate or a place is resolved to [lng, lat]. */
  onResolve: (lngLat: [number, number], label: string) => void
  /** Called when the field is cleared / edited so the previous value is stale. */
  onClear?: () => void
  /** Show a "use my current location" button. */
  showMyLocation?: boolean
  /** Bias autocomplete toward this [lng, lat] (e.g. current map center). */
  proximity?: [number, number]
  disabled?: boolean
  ariaLabel?: string
}

/**
 * An input that accepts EITHER a place name (Mapbox geocoding, with
 * autocomplete) OR raw coordinates (decimal / DMS, any order). Used by the
 * directions Start/Destination fields so they aren't coordinate-only.
 */
export function LocationSearchField({
  placeholder = 'Search a place or coordinates',
  initialText = '',
  onResolve,
  onClear,
  showMyLocation = false,
  proximity,
  disabled,
  ariaLabel,
}: Props) {
  const [text, setText] = useState(initialText)
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [resolved, setResolved] = useState(initialText !== '')
  const [locating, setLocating] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resolve = useCallback(
    (lngLat: [number, number], label: string) => {
      setText(label)
      setSuggestions([])
      setActiveIndex(-1)
      setResolved(true)
      onResolve(lngLat, label)
    },
    [onResolve]
  )

  const selectSuggestion = useCallback(
    async (s: PlaceSuggestion) => {
      setText(s.name)
      setSuggestions([])
      const place = await retrievePlace(s.id)
      if (place) resolve(place.lngLat, place.label)
    },
    [resolve]
  )

  // Debounced: parse coordinates instantly, otherwise fetch place suggestions.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (resolved) return // text reflects a resolved value; don't re-query
    const q = text.trim()
    if (q.length < 3) {
      setSuggestions([])
      return
    }
    if (parseToLngLat(q)) {
      // It's a coordinate — no autocomplete needed.
      setSuggestions([])
      return
    }
    debounceRef.current = setTimeout(async () => {
      const results = await suggestPlaces(q, { proximity, limit: 5 })
      setSuggestions(results)
      setActiveIndex(-1)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [text, resolved, proximity])

  const commitTyped = () => {
    const q = text.trim()
    if (!q) return
    const coords = parseToLngLat(q)
    if (coords) {
      resolve(coords, formatLngLat(coords))
    } else if (suggestions[0]) {
      selectSuggestion(suggestions[0])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        selectSuggestion(suggestions[activeIndex])
      } else {
        commitTyped()
      }
    } else if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Escape') {
      setSuggestions([])
      setActiveIndex(-1)
    }
  }

  const clear = () => {
    setText('')
    setSuggestions([])
    setActiveIndex(-1)
    setResolved(false)
    onClear?.()
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const lngLat: [number, number] = [pos.coords.longitude, pos.coords.latitude]
        resolve(lngLat, `My location (${formatLngLat(lngLat)})`)
      },
      () => setLocating(false)
    )
  }

  return (
    <div className="locfield">
      <div className="locfield-input-wrap">
        <Search size={16} className="locfield-icon" />
        <input
          type="text"
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value)
            if (resolved) {
              setResolved(false)
              onClear?.()
            }
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setTimeout(() => setSuggestions([]), 150)}
          placeholder={placeholder}
          className="locfield-input"
          autoComplete="off"
          aria-label={ariaLabel || placeholder}
        />
        {text && !disabled && (
          <button type="button" className="locfield-btn" onClick={clear} title="Clear" aria-label="Clear">
            <X size={15} />
          </button>
        )}
        {showMyLocation && (
          <button
            type="button"
            className="locfield-btn locfield-btn-locate"
            onClick={useMyLocation}
            disabled={disabled || locating}
            title="Use my current location"
            aria-label="Use my current location"
          >
            {locating ? <Loader size={15} className="records-spinner" /> : <Crosshair size={15} />}
          </button>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="locfield-suggestions" role="listbox">
          {suggestions.map((s, idx) => (
            <button
              key={s.id || idx}
              type="button"
              role="option"
              aria-selected={idx === activeIndex}
              className={`locfield-suggestion ${idx === activeIndex ? 'active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault()
                selectSuggestion(s)
              }}
            >
              <span className="locfield-suggestion-text">{s.name}</span>
              {s.full && <span className="locfield-suggestion-place">{s.full}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
