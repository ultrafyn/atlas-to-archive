import { useState } from 'react'
import type { SavedLocation } from '@/api/lands.api'
import { useLands, useDeleteLand } from '@/hooks/useLands'
import { useNavigate } from '@/lib/router-compat'
import { Edit2, Trash2, Loader, FileText, Link2, Mountain, MapPin, Calendar } from 'lucide-react'
import { ReportDialog } from '@/components/ReportDialog'
import { ShareDialog } from '@/components/ShareDialog'
import { TerrainPanel } from '@/components/TerrainPanel'

export default function LandsPage() {
  const { data: lands, isLoading, error } = useLands()
  const deleteLand = useDeleteLand()
  const navigate = useNavigate()

  const [selectedReportId, setSelectedReportId] = useState<number | null>(null)
  const [selectedShareId, setSelectedShareId] = useState<number | null>(null)
  const [selectedTerrainId, setSelectedTerrainId] = useState<number | null>(null)
  const [showTerrainPanel, setShowTerrainPanel] = useState(false)

  if (isLoading) {
    return (
      <div className="lands-loading">
        <Loader className="lands-loading-spinner" size={32} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="lands-error">
        <p className="lands-error-message">Failed to load lands</p>
      </div>
    )
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this land?')) {
      deleteLand.mutate(id)
    }
  }

  return (
    <div className="lands-container">
      <nav className="lands-navbar">
        <div className="lands-navbar-content">
          <div>
            <h1 className="lands-navbar-title">Saved Locations</h1>
            <p className="lands-navbar-subtitle">Manage and analyze your land parcels</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/map')}
            className="lands-navbar-button"
          >
            + New Location
          </button>
        </div>
      </nav>

      <main className="lands-main">
        {!lands || lands.length === 0 ? (
          <div className="lands-empty">
            <div className="lands-empty-container">
              <MapPin className="lands-empty-icon" />
              <p className="lands-empty-text">No saved locations yet</p>
              <button
                type="button"
                onClick={() => navigate('/map')}
                className="lands-empty-button"
              >
                Go to Map & Draw
              </button>
            </div>
          </div>
        ) : (
          <div className="lands-grid">
            {lands.map((land: SavedLocation) => (
              <div key={land.id} className="lands-card">
                <div className="lands-card-header">
                  <div>
                    <h3 className="lands-card-title">{land.title}</h3>
                    <p className="lands-card-description">{land.description}</p>
                  </div>
                </div>

                <div className="lands-card-area">
                  <div className="lands-card-area-item">
                    <span className="lands-card-area-label">Area:</span>
                    <span className="lands-card-area-value">{land.area_sqm.toFixed(0)} m²</span>
                  </div>
                  <div className="lands-card-area-item">
                    <span className="lands-card-area-label">Hectares:</span>
                    <span className="lands-card-area-value">{(land.area_sqm / 10000).toFixed(2)} ha</span>
                  </div>
                </div>

                <p className="lands-card-date">
                  <Calendar size={14} />
                  {new Date(land.created_at).toLocaleDateString()}
                </p>

                <div className="lands-card-buttons">
                  <button
                    type="button"
                    onClick={() => setSelectedReportId(land.id)}
                    title="Generate PDF report"
                    className="lands-card-button lands-card-button-report"
                  >
                    <FileText size={14} />
                    Report
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedShareId(land.id)}
                    title="Create share link"
                    className="lands-card-button lands-card-button-share"
                  >
                    <Link2 size={14} />
                    Share
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTerrainId(land.id)
                      setShowTerrainPanel(true)
                    }}
                    title="View terrain analysis"
                    className="lands-card-button lands-card-button-terrain"
                  >
                    <Mountain size={14} />
                    Terrain
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/lands/${land.id}`)}
                    className="lands-card-button lands-card-button-view"
                  >
                    <Edit2 size={14} />
                    View
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(land.id.toString())}
                  disabled={deleteLand.isPending}
                  className="lands-card-delete"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedReportId && (
        <ReportDialog
          locationId={selectedReportId}
          locationTitle={lands?.find((l: SavedLocation) => l.id === selectedReportId)?.title || 'Location'}
          onClose={() => setSelectedReportId(null)}
        />
      )}

      {selectedShareId && (
        <ShareDialog
          locationId={selectedShareId}
          locationTitle={lands?.find((l: SavedLocation) => l.id === selectedShareId)?.title || 'Location'}
          onClose={() => setSelectedShareId(null)}
        />
      )}

      {selectedTerrainId && showTerrainPanel && (
        <TerrainPanel locationId={selectedTerrainId} isOpen={showTerrainPanel} />
      )}
    </div>
  )
}

