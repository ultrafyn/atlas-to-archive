import { X } from 'lucide-react'
import type { Map } from 'mapbox-gl'
import { useState } from 'react'

type MapStyle = 'streets' | 'satellite' | 'terrain'

interface MapTypeSelectorProps {
  open: boolean
  onClose: () => void
  map: Map | null
  enable3D?: boolean
  onToggle3D?: (enabled: boolean) => void
  onStreetView?: (coords: [number, number]) => void
}

export const MapTypeSelector = ({ open, onClose, map, enable3D = false, onToggle3D, onStreetView }: MapTypeSelectorProps) => {
  const [selectedStyle, setSelectedStyle] = useState<MapStyle>('satellite')

  const mapStyles = {
    streets: 'mapbox://styles/mapbox/streets-v12',
    satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
    terrain: 'mapbox://styles/mapbox/outdoors-v12',
  }

  const handleStyleChange = (style: MapStyle) => {
    setSelectedStyle(style)
    if (map) {
      try {
        map.setStyle(mapStyles[style])
        console.log(`Map style changed to: ${style}`)
      } catch (error) {
        console.error('Error changing map style:', error)
      }
    }
  }

  return (
    <>
      {/* Bottom Sheet Modal */}
      {open && (
        <div className="map-type-modal">
          {/* Backdrop */}
          <div className="map-type-backdrop" onClick={onClose} />

          {/* Bottom Sheet Panel */}
          <div className="map-type-bottom-sheet">
            {/* Header */}
            <div className="map-type-header">
              <h3 className="map-type-title">Map type & Layers</h3>
              <button
                type="button"
                onClick={onClose}
                title="Close"
                className="map-type-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="map-type-content">
              {/* Map Types */}
              <div className="map-type-section">
                <div className="map-type-options">
                  <button
                    type="button"
                    onClick={() => handleStyleChange('satellite')}
                    className={`map-type-option ${selectedStyle === 'satellite' ? 'selected' : ''}`}
                    title="Satellite imagery with labels"
                  >
                    <div className="map-type-option-icon satellite"></div>
                    <span>Satellite</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStyleChange('streets')}
                    className={`map-type-option ${selectedStyle === 'streets' ? 'selected' : ''}`}
                    title="Street map"
                  >
                    <div className="map-type-option-icon default"></div>
                    <span>Streets</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStyleChange('terrain')}
                    className={`map-type-option ${selectedStyle === 'terrain' ? 'selected' : ''}`}
                    title="Terrain &amp; outdoors"
                  >
                    <div className="map-type-option-icon terrain"></div>
                    <span>Terrain</span>
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="map-type-divider"></div>

              {/* Map Details */}
              <div className="map-type-section">
                <h4 className="map-type-section-title">Map details</h4>
                <div className="map-type-options">
                  <button
                    type="button"
                    onClick={() => {
                      if (map) {
                        const center = map.getCenter()
                        onStreetView?.([center.lng, center.lat])
                      }
                    }}
                    className="map-type-detail-option"
                    title="Street View"
                  >
                    <div className="map-type-detail-icon street-view"></div>
                    <span>Street<br />View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggle3D?.(!enable3D)}
                    className={`map-type-detail-option ${enable3D ? 'active' : ''}`}
                    title={enable3D ? 'Disable 3D' : 'Enable 3D'}
                  >
                    <div className={`map-type-detail-icon buildings ${enable3D ? 'active' : ''}`}></div>
                    <span>3D<br />Terrain</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
