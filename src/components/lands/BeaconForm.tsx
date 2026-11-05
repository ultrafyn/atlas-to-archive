import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useCreateBeacon } from '@/hooks/useBeacons'
import { parseCoordinates } from '@/utils/coordinateParser'

interface BeaconFormProps {
  locationId: number
  onSuccess?: () => void
}

export const BeaconForm = ({ locationId, onSuccess }: BeaconFormProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [beaconNumber, setBeaconNumber] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const createBeacon = useCreateBeacon(locationId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!beaconNumber || !latitude || !longitude) {
      setError('Please fill in all required fields')
      return
    }

    // Try parsing as decimal first (single value)
    let lat: number | null = null
    let lon: number | null = null

    // Check if input looks like DMS format for both coords
    const dmsMatch = (latitude + ' ' + longitude).match(
      /(\d+)°(\d+)'([\d.]+)"([NSEW])\s*(\d+)°(\d+)'([\d.]+)"([NSEW])/i
    )

    if (dmsMatch) {
      // Parse as combined DMS format
      const coords = parseCoordinates(latitude + ' ' + longitude)
      if (!coords) {
        setError('Invalid DMS coordinate format')
        return
      }
      ;[lat, lon] = coords
    } else {
      // Parse each coordinate separately (supports DMS or decimal for each)
      const latCoords = parseCoordinates(latitude + ' 0')
      const lonCoords = parseCoordinates('0 ' + longitude)

      if (!latCoords || !lonCoords) {
        // Try parsing as simple decimal values
        const latNum = parseFloat(latitude)
        const lonNum = parseFloat(longitude)

        if (isNaN(latNum) || isNaN(lonNum)) {
          setError(
            'Invalid coordinate format. Use decimal (40.7128) or DMS (40°42\'46"N)'
          )
          return
        }

        // Validate ranges
        if (latNum < -90 || latNum > 90) {
          setError('Latitude must be between -90 and 90')
          return
        }
        if (lonNum < -180 || lonNum > 180) {
          setError('Longitude must be between -180 and 180')
          return
        }

        lat = latNum
        lon = lonNum
      } else {
        lat = latCoords[0]
        lon = lonCoords[1]
      }
    }

    const beaconNum = parseInt(beaconNumber, 10)
    if (isNaN(beaconNum) || beaconNum < 0) {
      setError('Beacon number must be a valid positive number')
      return
    }

    createBeacon.mutate(
      {
        beacon_number: beaconNum,
        latitude: lat,
        longitude: lon,
        notes: notes || '',
      },
      {
        onSuccess: () => {
          setBeaconNumber('')
          setLatitude('')
          setLongitude('')
          setNotes('')
          setError('')
          setIsOpen(false)
          onSuccess?.()
        },
      }
    )
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="beacon-form-trigger bg-teal-700 text-white px-4 py-2 rounded-xl font-semibold hover:bg-teal-800 transition-all flex items-center gap-2 shadow-sm"
      >
        <Plus size={16} />
        Add Beacon
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="beacon-form bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
      <div className="beacon-form-header bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
        <h3 className="beacon-form-title text-lg font-bold text-slate-900">Add Beacon</h3>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="beacon-form-close text-slate-400 hover:text-slate-600 transition-colors"
          title="Close form"
        >
          <X size={20} />
        </button>
      </div>

      <div className="beacon-form-body p-6 space-y-4">
        <div className="beacon-form-field flex flex-col gap-1.5">
          <label htmlFor="beacon-number" className="beacon-form-label text-sm font-medium text-slate-700">
            Beacon Number *
          </label>
          <input
            id="beacon-number"
            type="number"
            value={beaconNumber}
            onChange={(e) => setBeaconNumber(e.target.value)}
            placeholder="e.g., 1"
            className="beacon-form-input w-full bg-slate-50 border border-slate-300 p-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            required
          />
        </div>

        <div className="beacon-form-field flex flex-col gap-1.5">
          <label htmlFor="latitude" className="beacon-form-label text-sm font-medium text-slate-700">
            Latitude * (DMS or Decimal)
          </label>
          <input
            id="latitude"
            type="text"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="e.g., 40°42'46N or 40.7128"
            className="beacon-form-input w-full bg-slate-50 border border-slate-300 p-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            required
          />
        </div>

        <div className="beacon-form-field flex flex-col gap-1.5">
          <label htmlFor="longitude" className="beacon-form-label text-sm font-medium text-slate-700">
            Longitude * (DMS or Decimal)
          </label>
          <input
            id="longitude"
            type="text"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="e.g., 74°00'21W or -74.0060"
            className="beacon-form-input w-full bg-slate-50 border border-slate-300 p-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            required
          />
        </div>

        <div className="beacon-form-field flex flex-col gap-1.5">
          <label htmlFor="notes" className="beacon-form-label text-sm font-medium text-slate-700">
            Notes
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Additional information about this beacon..."
            className="beacon-form-textarea w-full bg-slate-50 border border-slate-300 p-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            rows={2}
          />
        </div>

        {error && (
          <div className="beacon-form-error p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-200 font-medium">
            {error}
          </div>
        )}
      </div>

      <div className="beacon-form-actions flex justify-end gap-3 p-6 bg-slate-50 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="beacon-form-cancel px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 transition-colors font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={createBeacon.isPending}
          className="beacon-form-submit bg-teal-700 text-white px-6 py-2 rounded-xl font-semibold hover:bg-teal-800 transition-all flex items-center gap-2 shadow-sm"
        >
          {createBeacon.isPending ? 'Adding...' : 'Add Beacon'}
        </button>
      </div>
    </form>
  )
}
