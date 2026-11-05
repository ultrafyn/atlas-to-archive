import { Loader, Trash2, MapPin } from 'lucide-react'
import { useBeacons, useDeleteBeacon } from '@/hooks/useBeacons'
import type { Beacon } from '@/api/lands.api'

interface BeaconsListProps {
  locationId: number
  onBeaconSelect?: (beacon: Beacon) => void
}

export const BeaconsList = ({ locationId, onBeaconSelect }: BeaconsListProps) => {
  const { data: beacons, isLoading } = useBeacons(locationId)
  const deleteBeacon = useDeleteBeacon(locationId)

  const handleDelete = (beaconId: number) => {
    if (confirm('Are you sure you want to delete this beacon?')) {
      deleteBeacon.mutate(beaconId)
    }
  }

  if (isLoading) {
    return (
      <div className="beacons-loading flex items-center gap-2 p-4 text-slate-500 text-sm">
        <Loader className="beacons-loading-spinner animate-spin" size={18} />
        Loading beacons...
      </div>
    )
  }

  if (!beacons || beacons.length === 0) {
    return (
      <div className="beacons-empty flex flex-col items-center justify-center p-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
        <MapPin size={32} className="mb-2 opacity-50" />
        <p className="text-sm font-medium">No beacons added yet</p>
      </div>
    )
  }

  return (
    <div className="beacons-list">
      {beacons.map((beacon: Beacon) => (
        <div
          key={beacon.id}
          className="beacon-item"
          onClick={() => onBeaconSelect?.(beacon)}
        >
          <div className="beacon-item-content">
            <div className="beacon-item-number">
              Beacon {beacon.beacon_number}
            </div>
            <div className="beacon-item-coords">
              {beacon.latitude.toFixed(4)}, {beacon.longitude.toFixed(4)}
            </div>
            {beacon.notes && (
              <div className="beacon-item-notes">
                {beacon.notes}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleDelete(beacon.id)
            }}
            disabled={deleteBeacon.isPending}
            className="beacon-item-delete"
            title="Delete beacon"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
