import { useParams } from '@/lib/router-compat'
import { useViewSharedLocation } from '@/api/sharing.api'
import { VerificationBadge } from '@/components/shared/VerificationBadge'
import { LandMapViewer } from '@/components/lands/LandMapViewer'

export default function SharedLandPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isLoading, error } = useViewSharedLocation(token ?? '')

  if (isLoading) return <p className="p-8 text-center text-slate-500">Loading shared land…</p>
  if (error || !data) {
    return <p className="p-8 text-center text-slate-700">{(error as Error)?.message || 'This link is not available.'}</p>
  }
  const land = data.location
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-80"><LandMapViewer polygon={land.polygon} /></div>
        <div className="p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{land.title}</h1>
            <VerificationBadge status={land.verification_status} />
          </div>
          {land.human_readable_address && <p className="text-slate-600">{land.human_readable_address}</p>}
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><dt className="text-slate-400">Area</dt><dd className="font-semibold tabular-nums">{land.area_hectares} ha</dd></div>
            <div><dt className="text-slate-400">Acres</dt><dd className="font-semibold tabular-nums">{land.area_acres}</dd></div>
            <div><dt className="text-slate-400">Elevation</dt><dd className="font-semibold tabular-nums">{land.elevation_m ? `${land.elevation_m} m` : '—'}</dd></div>
            <div><dt className="text-slate-400">Terrain</dt><dd className="font-semibold capitalize">{land.terrain_difficulty || '—'}</dd></div>
          </dl>
          {land.description && <p className="text-slate-700">{land.description}</p>}
          <p className="text-xs text-slate-400">Shared by {data.shared_by} · {data.views} views</p>
        </div>
      </div>
    </div>
  )
}
