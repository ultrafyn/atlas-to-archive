import { useState } from 'react'
import { X, MapPin, Plus } from 'lucide-react'
import { useBeaconPolygonStore } from '@/stores/beaconPolygon.store'
import { usePolygonStore } from '@/stores/polygon.store'
import {
  isValidCoordinatePair,
  isDuplicateCoordinate,
  getCoordinateErrorMessage,
  formatCoordinates,
} from '@/utils/beaconGeometry'
import { toast } from 'sonner'

export const BeaconPolygonMode = () => {
  const { beacons, addBeacon, removeBeacon, clearAllBeacons, getPolygonFeature, toggleMode } =
    useBeaconPolygonStore()
  const setCurrentPolygon = usePolygonStore((state: any) => state.setCurrentPolygon)

  const [latInput, setLatInput] = useState('')
  const [lonInput, setLonInput] = useState('')
  const [error, setError] = useState('')

  const handleAddBeacon = () => {
    setError('')

    const lat = parseFloat(latInput)
    const lon = parseFloat(lonInput)

    // Validate coordinates
    if (!isValidCoordinatePair(lat, lon)) {
      const errorMsg = getCoordinateErrorMessage(lat, lon)
      setError(errorMsg)
      return
    }

    // Check for duplicates
    if (isDuplicateCoordinate(lat, lon, beacons)) {
      setError('This coordinate already exists in your beacon list')
      return
    }

    // Add beacon to store
    addBeacon(lat, lon)
    setLatInput('')
    setLonInput('')
    toast.success(`Beacon ${beacons.length + 1} added`)
  }

  const handleReady = () => {
    if (beacons.length < 3) {
      setError('You need at least 3 beacons to create a polygon')
      return
    }

    const polygonFeature = getPolygonFeature()
    if (!polygonFeature) {
      setError('Failed to create polygon from beacons')
      return
    }

    // Set polygon in store, which will trigger SavePolygonDialog
    setCurrentPolygon(polygonFeature)

    // Close beacon mode
    clearAllBeacons()
    toggleMode(false)
  }

  const handleCancel = () => {
    clearAllBeacons()
    toggleMode(false)
    setLatInput('')
    setLonInput('')
    setError('')
  }

  const canAddBeacon = latInput.trim() !== '' && lonInput.trim() !== ''
  const canReady = beacons.length >= 3

  return (
    <div className="beacon-polygon-mode">
      <div className="beacon-polygon-mode-header">
        <div className="beacon-polygon-mode-title-section">
          <MapPin size={20} className="beacon-polygon-mode-icon" />
          <h3 className="beacon-polygon-mode-title">Polygon by Beacons</h3>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="beacon-polygon-mode-close"
          title="Close beacon mode"
        >
          <X size={20} />
        </button>
      </div>

      {/* Input Section */}
      <div className="beacon-polygon-mode-section">
        <div className="beacon-polygon-mode-form-group">
          <label className="beacon-polygon-mode-label">Latitude</label>
          <input
            type="text"
            value={latInput}
            onChange={(e) => {
              setLatInput(e.target.value)
              setError('')
            }}
            placeholder="e.g., 40.7128"
            className="beacon-polygon-mode-input"
          />
        </div>

        <div className="beacon-polygon-mode-form-group">
          <label className="beacon-polygon-mode-label">Longitude</label>
          <input
            type="text"
            value={lonInput}
            onChange={(e) => {
              setLonInput(e.target.value)
              setError('')
            }}
            placeholder="e.g., -74.0060"
            className="beacon-polygon-mode-input"
          />
        </div>

        <button
          type="button"
          onClick={handleAddBeacon}
          disabled={!canAddBeacon}
          className="beacon-polygon-mode-add-btn"
          title="Add beacon to polygon"
        >
          <Plus size={16} />
          Add Beacon
        </button>

        {error && <div className="beacon-polygon-mode-error">{error}</div>}
      </div>

      {/* Beacons List */}
      <div className="beacon-polygon-mode-section">
        <div className="beacon-polygon-mode-list-header">
          <span className="beacon-polygon-mode-list-title">Beacons Added</span>
          <span className="beacon-polygon-mode-list-count">{beacons.length}</span>
        </div>

        {beacons.length === 0 ? (
          <div className="beacon-polygon-mode-empty">
            <p>No beacons added yet</p>
            <p className="beacon-polygon-mode-empty-hint">Add at least 3 to create a polygon</p>
          </div>
        ) : (
          <div className="beacon-polygon-mode-beacons-list">
            {beacons.map((beacon) => (
              <div key={beacon.id} className="beacon-polygon-mode-beacon-item">
                <div className="beacon-polygon-mode-beacon-info">
                  <span className="beacon-polygon-mode-beacon-number">{beacon.order}</span>
                  <span className="beacon-polygon-mode-beacon-coords">
                    {formatCoordinates(beacon.latitude, beacon.longitude)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeBeacon(beacon.id)
                    toast.success('Beacon removed')
                  }}
                  className="beacon-polygon-mode-beacon-remove"
                  title="Remove beacon"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="beacon-polygon-mode-actions">
        <button
          type="button"
          onClick={handleReady}
          disabled={!canReady}
          className="beacon-polygon-mode-button beacon-polygon-mode-button-primary"
          title={canReady ? 'Create polygon' : 'Add at least 3 beacons'}
        >
          Ready ({beacons.length})
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="beacon-polygon-mode-button beacon-polygon-mode-button-secondary"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
