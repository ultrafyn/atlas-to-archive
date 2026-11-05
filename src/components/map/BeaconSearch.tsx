import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useLands } from '@/hooks/useLands'
import { parseCoordinates } from '@/utils/coordinateParser'
import type { SavedLocation } from '@/api/lands.api'

interface BeaconSearchProps {
  onBeaconFound?: (land: SavedLocation) => void
  onCoordinateMarked?: (coords: [number, number]) => void
}

export const BeaconSearch = ({ onBeaconFound, onCoordinateMarked }: BeaconSearchProps) => {
  const [searchInput, setSearchInput] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [searchResults, setSearchResults] = useState<SavedLocation[]>([])
  const [searchType, setSearchType] = useState<'beacon' | 'coords'>('beacon')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const { data: lands } = useLands()

  const handleSearch = () => {
    setErrorMessage('')
    setSearchResults([])

    if (!searchInput.trim()) {
      setErrorMessage('Please enter a beacon number or coordinates')
      return
    }

    if (!lands || lands.length === 0) {
      setErrorMessage('No lands available')
      return
    }

    if (searchType === 'beacon') {
      // Search by beacon number
      const beaconNum = parseInt(searchInput, 10)
      if (isNaN(beaconNum)) {
        setErrorMessage('Please enter a valid beacon number')
        return
      }

      const results = lands.filter((land: SavedLocation) =>
        land.beacons?.some((beacon: any) => beacon.beacon_number === beaconNum)
      )

      if (results.length === 0) {
        setErrorMessage(`No lands found with beacon #${beaconNum}`)
      } else {
        setSearchResults(results)
      }
    } else {
      // Search by coordinates - supports DMS and decimal formats
      const coords = parseCoordinates(searchInput)
      if (!coords) {
        setErrorMessage('Please enter valid coordinates (e.g., 7°42\'2" N 8°31\'24" E or 7.7005, 8.5233)')
        return
      }

      const [searchLat, searchLon] = coords

      // Mark the coordinate on the map
      onCoordinateMarked?.([searchLat, searchLon])

      // Search for lands with beacons at these coordinates
      const results = lands.filter((land: SavedLocation) =>
        land.beacons?.some((beacon: any) => {
          const latDiff = Math.abs(beacon.latitude - searchLat)
          const lonDiff = Math.abs(beacon.longitude - searchLon)
          return latDiff < 0.0001 && lonDiff < 0.0001
        })
      )

      if (results.length === 0) {
        // Show success message - coordinates marked on map even if no lands found
        setSearchResults([])
        setErrorMessage('')
        setSuccessMessage(`📍 Coordinate marked on map: ${searchLat.toFixed(6)}, ${searchLon.toFixed(6)}`)
        setTimeout(() => {
          setSuccessMessage('')
        }, 4000)
      } else {
        setSearchResults(results)
        setSuccessMessage('')
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleSelectLand = (land: SavedLocation) => {
    onBeaconFound?.(land)
    setIsOpen(false)
    setSearchInput('')
    setSearchResults([])
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="beacon-search-trigger"
        title="Search by beacon or coordinates"
      >
        <Search size={18} />
        Find Land by Beacon
      </button>
    )
  }

  return (
    <div className="beacon-search-modal">
      <div className="beacon-search-backdrop" onClick={() => setIsOpen(false)} />
      <div className="beacon-search-container">
        <div className="beacon-search-header">
          <h3 className="beacon-search-title">Find Land by Beacon</h3>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="beacon-search-close"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="beacon-search-content">
          {/* Search type selector */}
          <div className="beacon-search-type-selector">
            <label className="beacon-search-radio">
              <input
                type="radio"
                checked={searchType === 'beacon'}
                onChange={() => {
                  setSearchType('beacon')
                  setSearchInput('')
                  setSearchResults([])
                  setErrorMessage('')
                }}
              />
              <span>By Beacon Number</span>
            </label>
            <label className="beacon-search-radio">
              <input
                type="radio"
                checked={searchType === 'coords'}
                onChange={() => {
                  setSearchType('coords')
                  setSearchInput('')
                  setSearchResults([])
                  setErrorMessage('')
                }}
              />
              <span>By Coordinates</span>
            </label>
          </div>

          {/* Input field */}
          <div className="beacon-search-input-group">
            <label className="beacon-search-label">
              {searchType === 'beacon' ? 'Beacon Number' : 'Coordinates (DMS or Decimal)'}
            </label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={searchType === 'beacon' ? 'e.g., 1' : 'e.g., 7°42\'2" N 8°31\'24" E or 7.7005, 8.5233'}
              className="beacon-search-input"
              autoFocus
            />
          </div>

          {/* Search button */}
          <button
            type="button"
            onClick={handleSearch}
            className="beacon-search-button"
          >
            <Search size={16} />
            Search
          </button>

          {/* Error message */}
          {errorMessage && (
            <div className="beacon-search-error">
              {errorMessage}
            </div>
          )}

          {/* Success message */}
          {successMessage && (
            <div className="beacon-search-success">
              {successMessage}
            </div>
          )}

          {/* Results */}
          {searchResults.length > 0 && (
            <div className="beacon-search-results">
              <h4 className="beacon-search-results-title">
                Found {searchResults.length} Land{searchResults.length !== 1 ? 's' : ''}
              </h4>
              <div className="beacon-search-results-list">
                {searchResults.map((land) => (
                  <button
                    key={land.id}
                    type="button"
                    onClick={() => handleSelectLand(land)}
                    className="beacon-search-result-item"
                  >
                    <div className="beacon-search-result-title">
                      {land.title}
                    </div>
                    <div className="beacon-search-result-details">
                      <span>{land.area_sqm.toFixed(0)} m²</span>
                      <span>{land.beacons?.length ?? 0} beacons</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
