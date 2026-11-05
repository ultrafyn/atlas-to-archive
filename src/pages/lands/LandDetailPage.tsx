import { useState } from 'react'
import { useParams, useNavigate } from '@/lib/router-compat'
import { useLandDetail, useUpdateLand, useDeleteLand } from '@/hooks/useLands'
import { ArrowLeft, Loader, Trash2, Edit2, Save, X, MapPin, Shield } from 'lucide-react'
import { LandMapViewer } from '@/components/lands/LandMapViewer'
import { BeaconForm } from '@/components/lands/BeaconForm'
import { BeaconsList } from '@/components/lands/BeaconsList'
import { LegalDocuments } from '@/components/lands/LegalDocuments'
import { LocationMetadata } from '@/components/lands/LocationMetadata'
import { LocationMetadataForm } from '@/components/lands/LocationMetadataForm'
import { DirectionsToLocation } from '@/components/lands/DirectionsToLocation'

export default function LandDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: land, isLoading, error } = useLandDetail(id)
  const updateLand = useUpdateLand(id!)
  const deleteLand = useDeleteLand()

  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [isEditingMetadata, setIsEditingMetadata] = useState(false)

  // Initialize edit fields when land data loads
  if (land && !isEditing && editTitle === '') {
    setEditTitle(land.title)
    setEditDescription(land.description || '')
  }

  if (isLoading) {
    return (
      <div className="land-detail-loading">
        <Loader size={32} />
      </div>
    )
  }

  if (error || !land) {
    return (
      <div className="land-detail-error">
        <div className="land-detail-error-card">
          <p className="land-detail-error-text">Failed to load land details</p>
          <button
            type="button"
            onClick={() => navigate('/lands')}
            className="land-detail-error-button"
          >
            Back to Lands
          </button>
        </div>
      </div>
    )
  }

  const handleSaveEdit = () => {
    if (editTitle.trim() === '') {
      return
    }
    updateLand.mutate({
      title: editTitle.trim(),
      description: editDescription.trim(),
    })
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this land parcel? This action cannot be undone.')) {
      deleteLand.mutate(id!, {
        onSuccess: () => {
          navigate('/lands')
        },
      })
    }
  }

  return (
    <div className="land-detail-page">
      {/* Header */}
      <nav className="land-detail-nav">
        <div className="land-detail-nav-container">
          <button
            type="button"
            onClick={() => navigate('/lands')}
            className="land-detail-nav-back text-slate-600 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Lands
          </button>
          <h1 className="land-detail-nav-title">Land Details</h1>
          <div style={{ width: '5rem' }} />
        </div>
      </nav>

      <main className="land-detail-main">
        <div className="land-detail-grid with-beacons">
          {/* Map Section */}
          <div className="land-detail-map-section">
            <div className="land-detail-card bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg">
              <div className="land-detail-card-map">
                <LandMapViewer polygon={land.polygon} />
              </div>
            </div>
          </div>

          {/* Location Metadata & Physical Properties */}
          <div className="land-detail-map-section" style={{ marginTop: '0' }}>
            <div className="land-detail-card bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg">
              <div className="land-detail-card-content">
                {isEditingMetadata ? (
                  <LocationMetadataForm
                    address={land.human_readable_address}
                    elevation={land.elevation_m}
                    terrainDifficulty={land.terrain_difficulty}
                    landUse={land.primary_land_use}
                    onUpdate={(data) => {
                      updateLand.mutate(data)
                      setIsEditingMetadata(false)
                    }}
                    isPending={updateLand.isPending}
                    onCancel={() => setIsEditingMetadata(false)}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <LocationMetadata
                      address={land.human_readable_address}
                      elevation={land.elevation_m}
                      terrainDifficulty={land.terrain_difficulty}
                      landUse={land.primary_land_use}
                      areaSqm={land.area_sqm}
                      areaHectares={land.area_hectares}
                      areaAcres={land.area_acres}
                      centerLat={land.center_lat}
                      centerLon={land.center_lon}
                    />
                    <button
                      type="button"
                      onClick={() => setIsEditingMetadata(true)}
                      className="land-detail-button land-detail-button-edit bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors"
                    >
                      <Edit2 size={16} />
                      Edit Metadata
                    </button>
                    <DirectionsToLocation
                      title={land.title}
                      latitude={land.center_lat}
                      longitude={land.center_lon}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div>
            <div className="land-detail-card bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg">
              <div className="land-detail-card-content">
                {/* Area Info */}
                <div className="land-detail-info-box bg-slate-50/50 p-4 rounded-lg border border-slate-100">
                  <div className="land-detail-info-item">
                    <span className="land-detail-info-label">Area</span>
                    <span className="land-detail-info-value font-semibold text-slate-900">{land.area_sqm.toFixed(0)} m²</span>
                  </div>
                  <div className="land-detail-info-item">
                    <span className="land-detail-info-label">Hectares</span>
                    <span className="land-detail-info-value font-semibold text-slate-900">{(land.area_sqm / 10000).toFixed(2)} ha</span>
                  </div>
                  <div className="land-detail-info-item">
                    <span className="land-detail-info-label">Created</span>
                    <span className="land-detail-info-value-small text-slate-500">{new Date(land.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Edit/View Mode */}
                {isEditing ? (
                  <div className="land-detail-form-group" style={{ gap: '1rem' }}>
                    <div className="land-detail-form-group">
                      <label className="land-detail-label">Title</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="land-detail-input"
                        placeholder="Land title"
                      />
                    </div>
                    <div className="land-detail-form-group">
                      <label className="land-detail-label">Description</label>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="land-detail-textarea"
                        placeholder="Land description"
                      />
                    </div>
                    <div className="land-detail-button-group flex gap-3">
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        disabled={updateLand.isPending}
                        className="land-detail-button land-detail-button-primary bg-teal-700 text-white hover:bg-teal-800 transition-colors"
                      >
                        <Save size={16} />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditing(false)
                          setEditTitle(land.title)
                          setEditDescription(land.description || '')
                        }}
                        className="land-detail-button land-detail-button-secondary bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <p className="land-detail-section-title">Title</p>
                      <p className="land-detail-section-content">{land.title}</p>
                    </div>
                    <div>
                      <p className="land-detail-section-title">Description</p>
                      <p className="land-detail-section-description">{land.description || 'No description'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="land-detail-button land-detail-button-edit bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors"
                    >
                      <Edit2 size={16} />
                      Edit Details
                    </button>
                  </div>
                )}

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteLand.isPending}
                  className="land-detail-button land-detail-button-delete bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors"
                >
                  <Trash2 size={16} />
                  Delete Land
                </button>
              </div>
            </div>
          </div>

          {/* Beacons Section */}
          <div>
            <div className="land-detail-beacons-section bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg">
              <div className="land-detail-beacons-header">
                <div className="land-detail-beacons-icon text-teal-700">
                  <MapPin />
                </div>
                <h3 className="land-detail-beacons-title">Beacons</h3>
              </div>

              <BeaconForm locationId={land.id} />

              <div>
                <h4 className="land-detail-beacons-list-title">Added Beacons</h4>
                <BeaconsList locationId={land.id} />
              </div>
            </div>
          </div>

          {/* Legal Documents Section */}
          <div className="land-detail-grid" style={{ gridColumn: 'span 1', marginTop: '2rem' }}>
            <div className="land-detail-card bg-white/80 backdrop-blur-md border border-slate-200 shadow-lg">
              <div className="land-detail-card-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ background: '#f3f4f6', padding: '0.5rem', borderRadius: '0.5rem', display: 'flex' }}>
                    <Shield size={20} style={{ color: '#1f2937' }} />
                  </div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                    Trust & Legal
                  </h3>
                </div>

                {/* Verification Status */}
                <div className="land-detail-info-box" style={{ marginBottom: '1rem' }}>
                  <div className="land-detail-info-item">
                    <span className="land-detail-info-label">Verification Status</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                      <span className={`verification-badge verification-${land.verification_status}`}>
                        {land.verification_status_display}
                      </span>
                    </div>
                  </div>
                  {land.government_registration_id && (
                    <div className="land-detail-info-item">
                      <span className="land-detail-info-label">Government Registration ID</span>
                      <span className="land-detail-info-value-small">{land.government_registration_id}</span>
                    </div>
                  )}
                </div>

                {/* Legal Documents */}
                <LegalDocuments locationId={land.id} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
