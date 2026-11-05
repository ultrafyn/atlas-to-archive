import { useState } from 'react'
import { X, Settings, HelpCircle, Wifi, Map as MapIcon, Loader, MapPin, Eye, Map } from 'lucide-react'
import { useLands } from '@/hooks/useLands'
import { useNavigate } from '@/lib/router-compat'
import type { SavedLocation } from '@/api/lands.api'
import { BeaconSearch } from '@/components/map/BeaconSearch'

interface MenuDrawerProps {
  open: boolean
  onClose: () => void
  onViewLandOnMap?: (land: SavedLocation) => void
  onCoordinateMarked?: (coords: [number, number]) => void
}

export const MenuDrawer = ({ open, onClose, onViewLandOnMap, onCoordinateMarked }: MenuDrawerProps) => {
  const navigate = useNavigate()
  const { data: lands, isLoading } = useLands()
  const [selectedLand, setSelectedLand] = useState<SavedLocation | null>(null)
  const [darkMode, setDarkMode] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )

  const handleToggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled)
    document.documentElement.classList.toggle('dark', enabled)
    try {
      localStorage.setItem('theme', enabled ? 'dark' : 'light')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleViewDetails = (landId: number) => {
    navigate(`/lands/${landId}`)
    setSelectedLand(null)
    onClose()
  }

  const handleViewOnMap = () => {
    if (selectedLand && onViewLandOnMap) {
      // Call the callback to center map on the land
      onViewLandOnMap(selectedLand)
      // Close menu and popup
      setSelectedLand(null)
      onClose()
    }
  }
  return (
    <>
      {/* Backdrop */}
      {open && <div className="menu-drawer-backdrop" onClick={onClose} />}

      {/* Drawer */}
      <div className={`menu-drawer ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="menu-drawer-header">
          <h2>
            <MapIcon size={24} />
            Menu
          </h2>
          <button
            type="button"
            onClick={onClose}
            title="Close menu"
            className="menu-drawer-close-btn"
          >
            <X size={22} />
          </button>
        </div>

        {/* Content */}
        <div className="menu-drawer-content">

          {/* Navigation Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <MapIcon size={18} />
              <h3>Navigation</h3>
            </div>
            <div className="menu-buttons-container">
              <a href="/dashboard" className="menu-button menu-link">
                Dashboard
              </a>
            </div>
          </section>

          {/* Divider */}
          <div className="menu-divider"></div>

          {/* Saved Lands Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <MapPin size={18} />
              <h3>Saved Lands</h3>
            </div>
            <div className="menu-lands-section">
              {isLoading ? (
                <div className="menu-lands-loading">
                  <Loader size={16} className="animate-spin" style={{ display: 'inline-block', marginRight: '8px' }} />
                  Loading...
                </div>
              ) : lands && lands.length > 0 ? (
                lands.map((land: SavedLocation) => (
                  <div
                    key={land.id}
                    className="menu-lands-item"
                    onClick={() => setSelectedLand(land)}
                  >
                    <p className="menu-lands-item-title">{land.title}</p>
                    <p className="menu-lands-item-area">{land.area_sqm.toFixed(0)} m²</p>
                  </div>
                ))
              ) : (
                <div className="menu-lands-empty">
                  No saved lands yet
                </div>
              )}
            </div>
          </section>

          {/* Divider */}
          <div className="menu-divider"></div>

          {/* Beacon Search Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <MapPin size={18} />
              <h3>Find by Beacon</h3>
            </div>
            <div className="menu-buttons-container">
              <BeaconSearch
                onBeaconFound={(land) => {
                  if (onViewLandOnMap) {
                    onViewLandOnMap(land)
                    onClose()
                  }
                }}
                onCoordinateMarked={(coords) => {
                  onCoordinateMarked?.(coords)
                  onClose()
                }}
              />
            </div>
          </section>

          {/* Divider */}
          <div className="menu-divider"></div>

          {/* Settings Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <Settings size={18} />
              <h3>Settings</h3>
            </div>
            <div className="menu-items-container">
              <label className="menu-checkbox-item">
                <input type="checkbox" />
                <div className="menu-checkbox-label">
                  <span className="menu-checkbox-label-text">Low bandwidth</span>
                  <span className="menu-checkbox-label-description">Reduce data usage</span>
                </div>
              </label>
              <label className="menu-checkbox-item">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => handleToggleDarkMode(e.target.checked)}
                />
                <div className="menu-checkbox-label">
                  <span className="menu-checkbox-label-text">Dark mode</span>
                  <span className="menu-checkbox-label-description">Easy on the eyes</span>
                </div>
              </label>
            </div>
          </section>

          {/* Divider */}
          <div className="menu-divider"></div>

          {/* Network Status Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <Wifi size={18} />
              <h3>Status</h3>
            </div>
            <div className="menu-status-container">
              <div className="menu-status-item">
                <span className="menu-status-label">Connection</span>
                <span className="menu-status-badge">Online</span>
              </div>
              <div className="menu-status-item">
                <span className="menu-status-label">Synced</span>
                <span className="menu-status-time">5 minutes ago</span>
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="menu-divider"></div>

          {/* Info Section */}
          <section className="menu-section">
            <div className="menu-section-header">
              <HelpCircle size={18} />
              <h3>More</h3>
            </div>
            <div className="menu-buttons-container">
              <button type="button" className="menu-button">
                How to use
              </button>
              <button type="button" className="menu-button">
                Preferences
              </button>
              <button type="button" className="menu-button">
                About LandLocator
              </button>
            </div>
          </section>

          {/* Footer */}
          <div className="menu-footer">
            <p>
              LandLocator v1.0<br />
              © 2024 All rights reserved
            </p>
          </div>
        </div>
      </div>

      {/* Land Details Popup */}
      {selectedLand && (
        <div className="menu-land-popup-overlay" onClick={() => setSelectedLand(null)}>
          <div className="menu-land-popup" onClick={(e) => e.stopPropagation()}>
            <div className="menu-land-popup-header">
              <h3>{selectedLand.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedLand(null)}
                className="menu-land-popup-close"
                title="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="menu-land-popup-body">
              <div className="menu-land-popup-info">
                <p className="menu-land-popup-label">Area</p>
                <p className="menu-land-popup-value">{selectedLand.area_sqm.toFixed(0)} m²</p>
              </div>
              <div className="menu-land-popup-info">
                <p className="menu-land-popup-label">Location</p>
                <p className="menu-land-popup-value">{selectedLand.center_lat.toFixed(4)}, {selectedLand.center_lon.toFixed(4)}</p>
              </div>
              {selectedLand.description && (
                <div className="menu-land-popup-info">
                  <p className="menu-land-popup-label">Description</p>
                  <p className="menu-land-popup-value">{selectedLand.description}</p>
                </div>
              )}
            </div>

            <div className="menu-land-popup-actions">
              <button
                type="button"
                onClick={() => handleViewOnMap()}
                className="menu-land-popup-btn menu-land-popup-btn-map"
              >
                <Map size={16} />
                View on Map
              </button>
              <button
                type="button"
                onClick={() => handleViewDetails(selectedLand.id)}
                className="menu-land-popup-btn menu-land-popup-btn-details"
              >
                <Eye size={16} />
                View Details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
