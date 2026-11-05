import type { Map } from 'mapbox-gl'
import { SavedLocationsLayer } from './SavedLocationsLayer'
import { DrawingLabelsLayer } from './DrawingLabelsLayer'

interface Land {
  id: number
  title: string
  area_sqm: number
  center_lon: number
  center_lat: number
}

interface MapLabelsProps {
  map: Map | null
  filteredLands?: Land[]
}

export const MapLabels = ({ map, filteredLands }: MapLabelsProps) => {
  return (
    <>
      <SavedLocationsLayer map={map} filteredLands={filteredLands} />
      <DrawingLabelsLayer map={map} />
    </>
  )
}
