import { X } from 'lucide-react'
import { ThemeSwitcher } from '@/components/map/ThemeSwitcher'
import { LowBandwidthToggle } from '@/components/shared/LowBandwidthToggle'
import { SyncStatusBadge } from '@/components/shared/SyncStatusBadge'
import type { Map } from 'mapbox-gl'

interface FloatingMenuDrawerProps {
  open: boolean
  onClose: () => void
  map: Map | null
  enable3D: boolean
  onToggle3D: (enabled: boolean) => void
  terrainExaggeration: number
  onTerrainExaggerationChange: (value: number) => void
  buildingOpacity: number
  onBuildingOpacityChange: (value: number) => void
  selectedFilter: string
  onFilterChange: (filter: string) => void
}

export const FloatingMenuDrawer = ({
  open,
  onClose,
  map,
  enable3D,
  onToggle3D,
  terrainExaggeration,
  onTerrainExaggerationChange,
  buildingOpacity,
  onBuildingOpacityChange,
  selectedFilter,
  onFilterChange,
}: FloatingMenuDrawerProps) => {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-35 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
          role="button"
          tabIndex={0}
          aria-label="Close menu"
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed left-0 top-0 h-screen w-80 bg-white shadow-2xl z-40 transform transition-all duration-300 ease-out overflow-y-auto ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b-2 border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50 sticky top-0 z-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-purple-900">🎮 Menu</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-purple-200 rounded-lg text-purple-600 transition-all"
              title="Close menu"
            >
              <X size={20} />
            </button>
          </div>
          <p className="text-xs text-gray-600 font-medium">Settings & filters</p>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Network Status */}
          <div>
            <h3 className="font-semibold text-gray-900 text-sm mb-3">📡 Network Status</h3>
            <div className="space-y-2">
              <SyncStatusBadge />
              <LowBandwidthToggle />
            </div>
          </div>

          {/* Category Filters */}
          <div>
            <h3 className="font-semibold text-gray-900 text-sm mb-3">🏷️ Filters</h3>
            <div className="space-y-2">
              {['My Lands', 'Large Areas', 'Recent', 'All'].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    onFilterChange(filter)
                    onClose()
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-all text-sm ${
                    selectedFilter === filter
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Settings */}
          <div>
            <h3 className="font-semibold text-gray-900 text-sm mb-3">🏔️ 3D Settings</h3>
            <ThemeSwitcher
              map={map}
              enable3D={enable3D}
              onToggle3D={onToggle3D}
              terrainExaggeration={terrainExaggeration}
              onTerrainExaggerationChange={onTerrainExaggerationChange}
              buildingOpacity={buildingOpacity}
              onBuildingOpacityChange={onBuildingOpacityChange}
            />
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-3 text-sm">📋 How to use:</h3>
            <ul className="text-xs text-blue-800 space-y-2">
              <li className="flex gap-2"><span>✏️</span> <span>Draw on the map using drawing tools</span></li>
              <li className="flex gap-2"><span>🔍</span> <span>Search locations by coordinates</span></li>
              <li className="flex gap-2"><span>💾</span> <span>Save your drawn polygons</span></li>
              <li className="flex gap-2"><span>📍</span> <span>Click saved locations to view</span></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
