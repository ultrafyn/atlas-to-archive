import type { Map } from 'mapbox-gl'
import { Mountain } from 'lucide-react'
import { useState } from 'react'
import { enable3DBuildings, disable3DBuildings } from '@/utils/mapboxBuildings'

interface Terrain3DControlsProps {
  map: Map | null
  enable3D?: boolean
  onToggle3D?: (enabled: boolean) => void
  terrainExaggeration?: number
  onTerrainExaggerationChange?: (value: number) => void
  buildingOpacity?: number
  onBuildingOpacityChange?: (value: number) => void
}

export const Terrain3DControls = ({
  map,
  enable3D = false,
  onToggle3D,
  terrainExaggeration = 1.5,
  onTerrainExaggerationChange,
  buildingOpacity = 60,
  onBuildingOpacityChange,
}: Terrain3DControlsProps) => {
  const [buildingsEnabled, setBuildingsEnabled] = useState(false)

  return (
    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg border-2 border-purple-200 space-y-3">
      <div className="flex items-center gap-2">
        <Mountain size={18} className="text-purple-600" />
        <h3 className="font-semibold text-purple-900 text-sm">3D Mapping</h3>
      </div>

      {/* 3D Terrain Toggle */}
      <label className="flex items-center gap-3 cursor-pointer hover:bg-white/50 p-2 rounded transition-all">
        <input
          type="checkbox"
          checked={enable3D || false}
          onChange={(e) => onToggle3D?.(e.target.checked)}
          title="Toggle 3D terrain"
          className="w-4 h-4 rounded accent-purple-600"
        />
        <span className="text-sm font-medium text-gray-700">3D Terrain</span>
      </label>

      {/* Terrain Exaggeration Slider */}
      {enable3D && (
        <div className="bg-white/60 p-2 rounded border border-purple-200 space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="terrain-height" className="text-xs font-semibold text-purple-900">
              Terrain Height
            </label>
            <span className="text-xs font-bold text-purple-600">
              {(terrainExaggeration || 1.5).toFixed(1)}x
            </span>
          </div>
          <input
            id="terrain-height"
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={terrainExaggeration || 1.5}
            onChange={(e) => onTerrainExaggerationChange?.(parseFloat(e.target.value))}
            title="Adjust terrain height exaggeration"
            className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <p className="text-xs text-purple-700">Adjust elevation exaggeration</p>
        </div>
      )}

      {/* 3D Buildings Toggle */}
      {enable3D && (
        <>
          <label className="flex items-center gap-3 cursor-pointer hover:bg-white/50 p-2 rounded transition-all">
            <input
              type="checkbox"
              checked={buildingsEnabled}
              onChange={(e) => {
                setBuildingsEnabled(e.target.checked)
                if (e.target.checked && map) {
                  enable3DBuildings(map)
                } else if (!e.target.checked && map) {
                  disable3DBuildings(map)
                }
              }}
              title="Toggle 3D buildings"
              className="w-4 h-4 rounded accent-purple-600"
            />
            <span className="text-sm font-medium text-gray-700">3D Buildings</span>
          </label>

          {/* Building Opacity Slider */}
          <div className="bg-white/60 p-2 rounded border border-purple-200 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="building-opacity" className="text-xs font-semibold text-purple-900">
                Building Opacity
              </label>
              <span className="text-xs font-bold text-purple-600">
                {(buildingOpacity || 60).toFixed(0)}%
              </span>
            </div>
            <input
              id="building-opacity"
              type="range"
              min="20"
              max="100"
              step="5"
              value={buildingOpacity || 60}
              onChange={(e) => {
                const opacity = parseInt(e.target.value) / 100
                onBuildingOpacityChange?.(parseInt(e.target.value))
                if (map && map.getLayer('3d-buildings')) {
                  map.setPaintProperty('3d-buildings', 'fill-extrusion-opacity', opacity)
                }
              }}
              title="Adjust building opacity"
              className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <p className="text-xs text-purple-700">Control building visibility</p>
          </div>
        </>
      )}

      {!enable3D && (
        <p className="text-xs text-purple-700 p-2 bg-white/60 rounded border border-purple-200">
          Enable 3D terrain to see elevation and building heights
        </p>
      )}
    </div>
  )
}
