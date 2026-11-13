import { MapPin, Mountain, Layers, Compass } from 'lucide-react'

interface LocationMetadataProps {
  address?: string
  elevation?: number
  terrainDifficulty?: string
  landUse?: string
  areaSqm: number
  areaHectares: number
  areaAcres: number
  centerLat: number
  centerLon: number
}

const TERRAIN_COLORS: Record<string, string> = {
  flat: 'terrain-flat',
  moderate: 'terrain-moderate',
  steep: 'terrain-steep',
  rolling: 'terrain-moderate',
  hilly: 'terrain-steep',
  mountainous: 'terrain-steep',
}

const LAND_USE_COLORS: Record<string, string> = {
  agricultural: 'land-use-agricultural',
  residential: 'land-use-residential',
  commercial: 'land-use-commercial',
  industrial: 'land-use-industrial',
  mixed: 'land-use-mixed',
  unzoned: 'land-use-unzoned',
  other: 'land-use-other',
}

export const LocationMetadata = ({
  address,
  elevation,
  terrainDifficulty,
  landUse,
  areaSqm,
  areaHectares,
  areaAcres,
  centerLat,
  centerLon,
}: LocationMetadataProps) => {
  return (
    <div className="location-metadata-container">
      {/* Location Info */}
      <div className="location-metadata-section">
        <h3 className="location-metadata-section-title">
          <MapPin size={18} />
          Location
        </h3>
        <div className="location-metadata-grid">
          <div className="location-metadata-item">
            <span className="location-metadata-label">Address</span>
            <span className="location-metadata-value">
              {address && address.trim() !== '' ? address : 'Not set'}
            </span>
          </div>
          <div className="location-metadata-item">
            <span className="location-metadata-label">Coordinates</span>
            <span className="location-metadata-value-small">
              {centerLat.toFixed(6)}, {centerLon.toFixed(6)}
            </span>
          </div>
        </div>
      </div>

      {/* Area Information */}
      <div className="location-metadata-section">
        <h3 className="location-metadata-section-title">
          <Layers size={18} />
          Area
        </h3>
        <div className="location-metadata-grid">
          <div className="location-metadata-item">
            <span className="location-metadata-label">Square Meters</span>
            <span className="location-metadata-value">
              {areaSqm.toLocaleString()} m²
            </span>
          </div>
          <div className="location-metadata-item">
            <span className="location-metadata-label">Hectares</span>
            <span className="location-metadata-value">
              {areaHectares.toFixed(2)} ha
            </span>
          </div>
          <div className="location-metadata-item">
            <span className="location-metadata-label">Acres</span>
            <span className="location-metadata-value">
              {areaAcres.toFixed(2)} ac
            </span>
          </div>
        </div>
      </div>

      {/* Terrain & Land Use */}
      <div className="location-metadata-section">
        <h3 className="location-metadata-section-title">
          <Mountain size={18} />
          Physical Properties
        </h3>
        <div className="location-metadata-grid">
          <div className="location-metadata-item">
            <span className="location-metadata-label">Elevation</span>
            <span className="location-metadata-value">
              {elevation !== undefined && elevation !== null && (elevation !== 0 || terrainDifficulty) ? `${elevation.toFixed(0)} m` : 'Not set'}
            </span>
          </div>
          <div className="location-metadata-item">
            <span className="location-metadata-label">Terrain Grade</span>
            {terrainDifficulty && terrainDifficulty.trim() !== '' ? (
              <span className={`terrain-badge ${TERRAIN_COLORS[terrainDifficulty]}`}>
                {terrainDifficulty.charAt(0).toUpperCase() + terrainDifficulty.slice(1)}
              </span>
            ) : (
              <span className="location-metadata-value">Not set</span>
            )}
          </div>
          <div className="location-metadata-item">
            <span className="location-metadata-label">Land Use</span>
            {landUse && landUse.trim() !== '' ? (
              <span className={`land-use-badge ${LAND_USE_COLORS[landUse]}`}>
                {landUse.charAt(0).toUpperCase() + landUse.slice(1).replace('_', ' ')}
              </span>
            ) : (
              <span className="location-metadata-value">Not set</span>
            )}
          </div>
        </div>
      </div>

      {/* Compass Info */}
      <div className="location-metadata-section">
        <h3 className="location-metadata-section-title">
          <Compass size={18} />
          Geo Reference
        </h3>
        <div className="location-metadata-compass">
          <div className="compass-display">
            <div className="compass-circle">
              <div className="compass-needle"></div>
              <div className="compass-directions">
                <span className="compass-n">N</span>
                <span className="compass-s">S</span>
                <span className="compass-e">E</span>
                <span className="compass-w">W</span>
              </div>
            </div>
          </div>
          <div className="compass-coords">
            <div>Latitude: {centerLat.toFixed(6)}°</div>
            <div>Longitude: {centerLon.toFixed(6)}°</div>
          </div>
        </div>
      </div>
    </div>
  )
}
