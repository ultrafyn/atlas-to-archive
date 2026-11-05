import type { Map } from 'mapbox-gl'
import { ThemeSelector } from './ThemeSelector'
import { Terrain3DControls } from './Terrain3DControls'
import { StreetViewButton } from './StreetViewButton'

interface ThemeSwitcherProps {
  map: Map | null
  enable3D?: boolean
  onToggle3D?: (enabled: boolean) => void
  terrainExaggeration?: number
  onTerrainExaggerationChange?: (value: number) => void
  buildingOpacity?: number
  onBuildingOpacityChange?: (value: number) => void
}

export const ThemeSwitcher = ({
  map,
  enable3D = false,
  onToggle3D,
  terrainExaggeration = 1.5,
  onTerrainExaggerationChange,
  buildingOpacity = 60,
  onBuildingOpacityChange,
}: ThemeSwitcherProps) => {
  return (
    <div className="relative w-full space-y-3">
      <ThemeSelector map={map} />
      <Terrain3DControls
        map={map}
        enable3D={enable3D}
        onToggle3D={onToggle3D}
        terrainExaggeration={terrainExaggeration}
        onTerrainExaggerationChange={onTerrainExaggerationChange}
        buildingOpacity={buildingOpacity}
        onBuildingOpacityChange={onBuildingOpacityChange}
      />
      <StreetViewButton map={map} />
    </div>
  )
}
