import { getGoogleMapsKey } from '@/lib/runtime-config'
import { useEffect, useState } from 'react'
import { X, ExternalLink, Eye, MapPin } from 'lucide-react'

interface StreetViewModalProps {
  open: boolean
  onClose: () => void
  latitude?: number
  longitude?: number
}

export const StreetViewModal = ({ open, onClose, latitude = 0, longitude = 0 }: StreetViewModalProps) => {
  const [loading, setLoading] = useState(true)
  const apiKey = getGoogleMapsKey() || undefined

  // Reset the loading state whenever a new location opens.
  useEffect(() => {
    if (open) setLoading(true)
  }, [open, latitude, longitude])

  if (!open) return null

  const hasLocation = Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude !== 0 || longitude !== 0)

  // Real, interactive Google Street View panorama (Maps Embed API — free).
  const embedUrl =
    apiKey && hasLocation
      ? `https://www.google.com/maps/embed/v1/streetview?key=${apiKey}&location=${latitude},${longitude}&heading=0&pitch=0&fov=90`
      : null

  // Opens the actual Google Maps Street View at this point (no API key needed).
  const googleMapsPanoUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latitude},${longitude}`

  return (
    <div className="street-view-modal-overlay" onClick={onClose}>
      <div className="street-view-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="street-view-modal-header">
          <div className="street-view-modal-heading">
            <Eye size={18} />
            <div>
              <h3>Street View</h3>
              {hasLocation && (
                <span className="street-view-coords">
                  {latitude.toFixed(5)}, {longitude.toFixed(5)}
                </span>
              )}
            </div>
          </div>
          <div className="street-view-modal-actions">
            <a
              href={googleMapsPanoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="street-view-open-btn"
              title="Open in Google Maps"
            >
              <ExternalLink size={15} />
              <span>Google Maps</span>
            </a>
            <button type="button" onClick={onClose} title="Close" className="street-view-modal-close-btn">
              <X size={22} />
            </button>
          </div>
        </div>

        {embedUrl ? (
          <>
            {loading && (
              <div className="street-view-loading">
                <div className="street-view-spinner" />
                <p>Loading street view…</p>
              </div>
            )}
            <iframe
              title="Google Street View"
              className="street-view-iframe"
              src={embedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setLoading(false)}
              style={{ visibility: loading ? 'hidden' : 'visible' }}
            />
          </>
        ) : (
          // No Google key configured — offer the real thing in a new tab.
          <div className="street-view-fallback">
            <span className="street-view-fallback-icon">
              <MapPin size={36} />
            </span>
            <p className="street-view-fallback-title">View this spot at street level</p>
            <p className="street-view-fallback-text">
              Open the actual Google Street View for these coordinates in a new tab.
            </p>
            <a
              href={googleMapsPanoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="street-view-fallback-btn"
            >
              <ExternalLink size={16} />
              Open Street View in Google Maps
            </a>
            <p className="street-view-fallback-note">
              Tip: add a Google Maps API key (<code>VITE_GOOGLE_MAPS_API_KEY</code>) with the
              “Maps Embed API” enabled to view the panorama right here in the app.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
