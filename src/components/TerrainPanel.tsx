import { useTerrainAnalysis } from '@/api/terrain.api';
import { Mountain, TrendingUp, Loader, AlertCircle, Waves, AlertTriangle } from 'lucide-react';

interface TerrainPanelProps {
  locationId: number | null;
  isOpen: boolean;
}

const DIFFICULTY_ICONS = {
  flat: Waves,
  rolling: TrendingUp,
  hilly: AlertTriangle,
  mountainous: Mountain,
};

export const TerrainPanel = ({ locationId, isOpen }: TerrainPanelProps) => {
  const { data: terrain, isLoading, error } = useTerrainAnalysis(locationId);

  if (!isOpen || !locationId) return null;

  return (
    <div className="terrain-dialog-overlay">
      <div className="terrain-dialog-container">
        <div className="terrain-dialog-header">
          <div className="terrain-dialog-header-content">
            <div className="terrain-dialog-header-icon">
              <Mountain size={24} />
            </div>
            <h3 className="terrain-dialog-header-title">Terrain Analysis</h3>
          </div>
        </div>

        {isLoading && (
          <div className="terrain-dialog-loading">
            <Loader className="terrain-dialog-loading-spinner" size={32} />
            <span className="terrain-dialog-loading-text">Analyzing terrain...</span>
          </div>
        )}

        {error && (
          <div className="terrain-dialog-error">
            <AlertCircle className="terrain-dialog-error-icon" size={24} />
            <div>
              <p className="terrain-dialog-error-title">Error Loading Terrain</p>
              <p className="terrain-dialog-error-description">Could not fetch terrain data. Try again later.</p>
            </div>
          </div>
        )}

        {terrain && (
          <div className="terrain-dialog-content">
            {/* Elevation Stats */}
            <div className="terrain-elevation-grid">
              <div className="terrain-elevation-card terrain-elevation-card-min">
                <p className="terrain-elevation-label">Min Elevation</p>
                <p className="terrain-elevation-value">{terrain.elevation_stats.min}m</p>
              </div>
              <div className="terrain-elevation-card terrain-elevation-card-max">
                <p className="terrain-elevation-label">Max Elevation</p>
                <p className="terrain-elevation-value">{terrain.elevation_stats.max}m</p>
              </div>
              <div className="terrain-elevation-card terrain-elevation-card-avg">
                <p className="terrain-elevation-label">Average</p>
                <p className="terrain-elevation-value">{terrain.elevation_stats.avg.toFixed(1)}m</p>
              </div>
              <div className="terrain-elevation-card terrain-elevation-card-range">
                <p className="terrain-elevation-label">Range</p>
                <p className="terrain-elevation-value">{terrain.elevation_stats.range}m</p>
              </div>
            </div>

            {/* Terrain Difficulty */}
            <div className="terrain-difficulty-section">
              <div className="terrain-difficulty-header">
                <TrendingUp />
                <span className="terrain-difficulty-label">Terrain Difficulty</span>
              </div>
              {(() => {
                const IconComponent = DIFFICULTY_ICONS[terrain.terrain_difficulty];
                const difficultyClass = `terrain-difficulty-badge-${terrain.terrain_difficulty}`;
                return (
                  <div className={`terrain-difficulty-badge ${difficultyClass}`}>
                    <IconComponent size={18} />
                    {terrain.terrain_difficulty.charAt(0).toUpperCase() + terrain.terrain_difficulty.slice(1)}
                  </div>
                );
              })()}
            </div>

            {/* Summary */}
            <div className="terrain-summary-box">
              <p className="terrain-summary-text">
                This land has <span className="terrain-summary-highlight">{terrain.elevation_profile.length} vertices</span> with an elevation variation of <span className="terrain-summary-highlight">{terrain.elevation_stats.range}m</span>, classified as <span className="terrain-summary-highlight">{terrain.terrain_difficulty}</span> terrain.
              </p>
            </div>
          </div>
        )}

        {!isLoading && !error && !terrain && (
          <div className="terrain-no-data">
            <p>No terrain data available</p>
          </div>
        )}
      </div>
    </div>
  );
};
