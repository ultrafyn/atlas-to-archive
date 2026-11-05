import { useState } from 'react'
import { usePolygonStore } from '@/stores/polygon.store'
import { useCreateLand } from '@/hooks/useLands'
import { Save, Zap, X } from 'lucide-react'

interface SavePolygonDialogProps {
  onClose?: () => void
}

export const SavePolygonDialog = ({ onClose }: SavePolygonDialogProps) => {
  const { currentPolygon, calculateArea, clearCurrentPolygon } = usePolygonStore()
  const createLand = useCreateLand()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  if (!currentPolygon || !currentPolygon.geometry?.coordinates?.[0]?.length) {
    return null
  }

  const areaCalc = calculateArea(currentPolygon)
  const center = currentPolygon.geometry.coordinates[0][0]

  const handleSave = async () => {
    if (!title.trim()) {
      console.warn('🚫 Save aborted: title is empty')
      return
    }

    setLoading(true)
    console.log('💾 Starting save with:', { title, description, polygonType: currentPolygon?.geometry?.type })

    try {
      const saveData = {
        title,
        description,
        polygon: currentPolygon as any,
        area_sqm: areaCalc.sqm,
        center_lon: center[0],
        center_lat: center[1],
      }
      console.log('📤 Sending to API:', saveData)

      await createLand.mutateAsync(saveData)

      console.log('✅ Save successful!')
      setSaveSuccess(true)
      setTimeout(() => {
        setTitle('')
        setDescription('')
        setSaveSuccess(false)
        clearCurrentPolygon()
        onClose?.()
      }, 1500)
    } catch (error) {
      console.error('❌ Save failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    clearCurrentPolygon()
    setTitle('')
    setDescription('')
    onClose?.()
  }

  return (
    <div className="save-polygon-dialog">
      <div className="save-polygon-header bg-slate-50 border-b border-slate-200">
        <div className="save-polygon-title">
          <Zap className="save-polygon-icon text-teal-700" size={20} />
          <h3 className="text-slate-900">Save Your Land</h3>
        </div>
        <button
          type="button"
          onClick={handleClose}
          title="Close"
          className="save-polygon-close-btn text-slate-400 hover:text-slate-600"
        >
          <X size={18} />
        </button>
      </div>

      {saveSuccess ? (
        <div className="save-polygon-success">
          <p className="save-polygon-success-icon">✅</p>
          <p className="save-polygon-success-title">Saved!</p>
          <p className="save-polygon-success-text">Your land has been saved successfully</p>
        </div>
      ) : (
        <div className="save-polygon-content">
          <div className="save-polygon-field">
            <label>Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Farm Plot A"
              disabled={loading}
            />
          </div>

          <div className="save-polygon-field">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details about this land..."
              rows={2}
              disabled={loading}
            />
          </div>

          <div className="save-polygon-area">
            <p className="save-polygon-area-label">Area</p>
            <div className="save-polygon-area-grid flex gap-3">
              <div className="save-polygon-area-item bg-slate-50 border border-slate-200 p-2 rounded-lg shadow-sm flex flex-col items-center min-w-[80px]">
                <p className="save-polygon-area-value font-semibold text-slate-900">{areaCalc.sqm.toFixed(0)}</p>
                <p className="save-polygon-area-unit text-xs text-slate-500">m²</p>
              </div>
              <div className="save-polygon-area-item bg-slate-50 border border-slate-200 p-2 rounded-lg shadow-sm flex flex-col items-center min-w-[80px]">
                <p className="save-polygon-area-value font-semibold text-slate-900">{areaCalc.hectares.toFixed(2)}</p>
                <p className="save-polygon-area-unit text-xs text-slate-500">ha</p>
              </div>
              <div className="save-polygon-area-item bg-slate-50 border border-slate-200 p-2 rounded-lg shadow-sm flex flex-col items-center min-w-[80px]">
                <p className="save-polygon-area-value font-semibold text-slate-900">{areaCalc.acres.toFixed(2)}</p>
                <p className="save-polygon-area-unit text-xs text-slate-500">ac</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || loading}
            className="save-polygon-submit bg-teal-700 text-white hover:bg-teal-800 transition-colors"
          >
            <Save size={16} />
            {loading ? 'Saving...' : 'Save Location'}
          </button>
        </div>
      )}
    </div>
  )
}
