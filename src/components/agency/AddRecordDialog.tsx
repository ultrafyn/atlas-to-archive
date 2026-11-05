import { useState, useEffect, useMemo } from 'react'
import { area as turfArea } from '@turf/turf'
import { X, Plus, Trash2, Loader, MapPin, FileUp } from 'lucide-react'
import apiClient from '@/api/axios'
import { useCreateAgencyRecord, useCheckOverlap } from '@/hooks/useAgency'
import type { ConflictRecord } from '@/api/agency.api'
import { ConflictBanner } from './ConflictBanner'
import { toast } from 'sonner'

interface Props {
  agencyId: number
  onClose: () => void
}

interface Corner {
  lng: string
  lat: string
}

const DOC_TYPES = [
  { value: 'survey_plan', label: 'Survey Plan' },
  { value: 'title_deed', label: 'Title Deed / C of O' },
  { value: 'registration_cert', label: 'Registration Certificate' },
  { value: 'other', label: 'Other' },
]

export function AddRecordDialog({ agencyId, onClose }: Props) {
  const [title, setTitle] = useState('')
  const [fileNumber, setFileNumber] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [ownerContact, setOwnerContact] = useState('')
  const [govId, setGovId] = useState('')
  const [corners, setCorners] = useState<Corner[]>([{ lng: '', lat: '' }, { lng: '', lat: '' }, { lng: '', lat: '' }])
  const [docType, setDocType] = useState('survey_plan')
  const [files, setFiles] = useState<File[]>([])
  const [conflicts, setConflicts] = useState<ConflictRecord[]>([])
  const [submitting, setSubmitting] = useState(false)

  const createRecord = useCreateAgencyRecord(agencyId)
  const checkOverlap = useCheckOverlap(agencyId)

  // Build a GeoJSON polygon from the entered corners (those that parse as numbers).
  const polygon = useMemo(() => {
    const pts = corners
      .map((c) => [parseFloat(c.lng), parseFloat(c.lat)] as [number, number])
      .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))
    if (pts.length < 3) return null
    const ring = [...pts, pts[0]]
    return {
      type: 'Feature' as const,
      geometry: { type: 'Polygon' as const, coordinates: [ring] },
      properties: {},
    }
  }, [corners])

  const areaSqm = useMemo(() => (polygon ? turfArea(polygon) : 0), [polygon])
  const center = useMemo(() => {
    if (!polygon) return null
    const pts = polygon.geometry.coordinates[0].slice(0, -1)
    const lng = pts.reduce((s, p) => s + p[0], 0) / pts.length
    const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length
    return { lng, lat }
  }, [polygon])

  // Debounced overlap check whenever the polygon changes.
  useEffect(() => {
    if (!polygon) {
      setConflicts([])
      return
    }
    const handle = setTimeout(() => {
      checkOverlap.mutate(
        { polygon: polygon as unknown as Record<string, unknown> },
        { onSuccess: (data) => setConflicts(data.conflicts) }
      )
    }, 500)
    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(polygon)])

  const updateCorner = (i: number, key: keyof Corner, value: string) => {
    setCorners((prev) => prev.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)))
  }
  const addCorner = () => setCorners((prev) => [...prev, { lng: '', lat: '' }])
  const removeCorner = (i: number) =>
    setCorners((prev) => (prev.length > 3 ? prev.filter((_, idx) => idx !== i) : prev))

  const canSubmit = title.trim() !== '' && polygon !== null && !submitting

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!polygon || !center) return
    setSubmitting(true)
    try {
      const record = await createRecord.mutateAsync({
        title: title.trim(),
        file_number: fileNumber.trim(),
        owner_name: ownerName.trim(),
        owner_contact: ownerContact.trim(),
        government_registration_id: govId.trim(),
        polygon: polygon as unknown as Record<string, unknown>,
        area_sqm: areaSqm,
        center_lon: center.lng,
        center_lat: center.lat,
      })

      // Attach any selected scans to the new record.
      for (const file of files) {
        const fd = new FormData()
        fd.append('document_type', docType)
        fd.append('document_name', file.name)
        fd.append('document_file', file)
        await apiClient.post(`/api/lands/${record.id}/legal-documents/`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }

      toast.success('Record added' + (files.length ? ` with ${files.length} document(s)` : ''))
      onClose()
    } catch {
      // errors surfaced via hook/toast
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="agency-modal-overlay" onClick={onClose}>
      <div className="agency-modal bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="agency-modal-header bg-slate-50 border-b border-slate-200 p-6 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-900">Add Land Record</h3>
          <button type="button" className="agency-modal-close text-slate-400 hover:text-slate-600 transition-colors" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="agency-modal-body p-6 space-y-6" onSubmit={handleSubmit}>
          <div className="agency-field-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="agency-field flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">Title / Plot name *</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Plot 14, Block B"
                required
                className="bg-slate-50 border border-slate-300 p-2 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-all"
              />
            </label>
            <label className="agency-field flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">File number</span>
              <input
                value={fileNumber}
                onChange={(e) => setFileNumber(e.target.value)}
                placeholder="LGS-2021-0099"
                className="bg-slate-50 border border-slate-300 p-2 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-all"
              />
            </label>
            <label className="agency-field flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">Owner name</span>
              <input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Alhaji Musa"
                className="bg-slate-50 border border-slate-300 p-2 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-all"
              />
            </label>
            <label className="agency-field flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">Owner contact</span>
              <input
                value={ownerContact}
                onChange={(e) => setOwnerContact(e.target.value)}
                placeholder="Phone or email"
                className="bg-slate-50 border border-slate-300 p-2 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-all"
              />
            </label>
            <label className="agency-field agency-field-full flex flex-col gap-1 col-span-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Government registration / C of O number</span>
              <input
                value={govId}
                onChange={(e) => setGovId(e.target.value)}
                placeholder="Title deed or parcel ID"
                className="bg-slate-50 border border-slate-300 p-2 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none transition-all"
              />
            </label>
          </div>

          <div className="agency-corners">
            <div className="agency-corners-head">
              <span className="agency-field-label"><MapPin size={14} /> Boundary corners (longitude, latitude)</span>
              <button type="button" className="agency-link-btn" onClick={addCorner}>
                <Plus size={14} /> Add corner
              </button>
            </div>
            {corners.map((c, i) => (
              <div key={i} className="agency-corner-row">
                <span className="agency-corner-num">{i + 1}</span>
                <input
                  inputMode="decimal"
                  value={c.lng}
                  onChange={(e) => updateCorner(i, 'lng', e.target.value)}
                  placeholder="Longitude (e.g. 8.5233)"
                  aria-label={`Corner ${i + 1} longitude`}
                />
                <input
                  inputMode="decimal"
                  value={c.lat}
                  onChange={(e) => updateCorner(i, 'lat', e.target.value)}
                  placeholder="Latitude (e.g. 7.7006)"
                  aria-label={`Corner ${i + 1} latitude`}
                />
                <button
                  type="button"
                  className="agency-corner-remove"
                  onClick={() => removeCorner(i)}
                  disabled={corners.length <= 3}
                  aria-label={`Remove corner ${i + 1}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <p className="agency-hint">
              {polygon
                ? `Area: ${(areaSqm / 10000).toFixed(2)} ha · ${(areaSqm / 4047).toFixed(2)} ac`
                : 'Enter at least 3 corners to form a parcel.'}
              {checkOverlap.isPending && polygon ? ' · checking for conflicts…' : ''}
            </p>
          </div>

          <ConflictBanner conflicts={conflicts} />

          <div className="agency-field-grid">
            <label className="agency-field">
              <span>Document type</span>
              <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                {DOC_TYPES.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </label>
            <label className="agency-field">
              <span><FileUp size={14} /> Scanned documents</span>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
              />
            </label>
          </div>
          {files.length > 0 && (
            <p className="agency-hint">{files.length} file(s) selected</p>
          )}

          <div className="agency-modal-actions flex justify-end gap-3 mt-8">
            <button type="button" className="agency-btn-secondary px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors font-medium" onClick={onClose}>Cancel</button>
            <button type="submit" className="agency-btn-primary bg-teal-700 text-white px-6 py-2 rounded-xl font-semibold hover:bg-teal-800 transition-colors flex items-center gap-2 shadow-sm" disabled={!canSubmit}>
              {submitting ? <Loader size={16} className="records-spinner" /> : <Plus size={16} />}
              {submitting ? 'Saving…' : 'Save record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
