import { useState } from 'react'
import { X, Save } from 'lucide-react'

interface LocationMetadataFormProps {
  address?: string
  elevation?: number
  terrainDifficulty?: string
  landUse?: string
  onUpdate: (data: {
    human_readable_address: string
    elevation_m: number
    terrain_difficulty: string
    primary_land_use: string
  }) => void
  isPending?: boolean
  onCancel?: () => void
}

const TERRAIN_OPTIONS = [
  { value: '', label: '-- Select --' },
  { value: 'flat', label: 'Flat (0-3%)' },
  { value: 'moderate', label: 'Moderate (4-10%)' },
  { value: 'steep', label: 'Steep (>10%)' },
]

const LAND_USE_OPTIONS = [
  { value: '', label: '-- Select --' },
  { value: 'agricultural', label: 'Agricultural' },
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'mixed', label: 'Mixed Use' },
  { value: 'unzoned', label: 'Unzoned' },
  { value: 'other', label: 'Other' },
]

export const LocationMetadataForm = ({
  address = '',
  elevation = 0,
  terrainDifficulty = '',
  landUse = '',
  onUpdate,
  isPending = false,
  onCancel,
}: LocationMetadataFormProps) => {
  const [formData, setFormData] = useState({
    human_readable_address: address,
    elevation_m: elevation,
    terrain_difficulty: terrainDifficulty,
    primary_land_use: landUse,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate(formData)
  }

  const handleCancel = () => {
    setFormData({
      human_readable_address: address,
      elevation_m: elevation,
      terrain_difficulty: terrainDifficulty,
      primary_land_use: landUse,
    })
    onCancel?.()
  }

  return (
    <form onSubmit={handleSubmit} className="location-metadata-form">
      <div className="location-metadata-form-group">
        <label className="location-metadata-form-label">Human-Readable Address</label>
        <input
          type="text"
          value={formData.human_readable_address}
          onChange={(e) =>
            setFormData({ ...formData, human_readable_address: e.target.value })
          }
          placeholder="e.g., Lekki, Lagos, Nigeria"
          className="location-metadata-form-input"
        />
      </div>

      <div className="location-metadata-form-group">
        <label className="location-metadata-form-label">Elevation (meters)</label>
        <input
          type="number"
          value={formData.elevation_m}
          onChange={(e) =>
            setFormData({ ...formData, elevation_m: parseFloat(e.target.value) || 0 })
          }
          placeholder="e.g., 100"
          className="location-metadata-form-input"
        />
      </div>

      <div className="location-metadata-form-group">
        <label className="location-metadata-form-label">Terrain Difficulty</label>
        <select
          value={formData.terrain_difficulty}
          onChange={(e) =>
            setFormData({ ...formData, terrain_difficulty: e.target.value })
          }
          className="location-metadata-form-select"
        >
          {TERRAIN_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="location-metadata-form-group">
        <label className="location-metadata-form-label">Primary Land Use</label>
        <select
          value={formData.primary_land_use}
          onChange={(e) =>
            setFormData({ ...formData, primary_land_use: e.target.value })
          }
          className="location-metadata-form-select"
        >
          {LAND_USE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="location-metadata-form-actions">
        <button
          type="submit"
          disabled={isPending}
          className="location-metadata-form-button primary"
        >
          <Save size={16} />
          Save Changes
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="location-metadata-form-button secondary"
        >
          <X size={16} />
          Cancel
        </button>
      </div>
    </form>
  )
}
