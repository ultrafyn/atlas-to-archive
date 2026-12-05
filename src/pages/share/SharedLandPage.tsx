import { useParams } from '@/lib/router-compat'
import { useViewSharedLocation } from '@/api/sharing.api'
import { VerificationBadge } from '@/components/shared/VerificationBadge'
import { LandMapViewer } from '@/components/lands/LandMapViewer'
import { Link2Off } from 'lucide-react'

function StateScreen({ title, body }: { title: string; body?: string }) {
  return (
    <div className="dashboard-modern min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-sm w-full rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        {body && (
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-primary">
            <Link2Off size={26} />
          </div>
        )}
        <h1 className="font-heading text-xl font-semibold text-foreground">{title}</h1>
        {body && <p className="mt-2 text-sm text-muted-foreground">{body}</p>}
        {body && (
          <a href="/" className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Go to LandLocator
          </a>
        )}
      </div>
    </div>
  )
}

export default function SharedLandPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isLoading, error } = useViewSharedLocation(token ?? '')

  if (isLoading) return <StateScreen title="Loading shared land…" />
  if (error || !data) {
    return (
      <StateScreen
        title="This link isn't available"
        body="It may have expired or been turned off by the owner. Ask them to share a new link."
      />
    )
  }
  const land = data.location
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-80"><LandMapViewer polygon={land.polygon} /></div>
        <div className="p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{land.title}</h1>
            <VerificationBadge status={land.verification_status} label={land.verification_source === 'agency' ? 'Agency verified' : undefined} />
          </div>
          <p className="text-sm text-muted-foreground">
            {land.verification_source === 'agency'
              ? 'Verified by an agency administrator. This is not a government title certification.'
              : 'Owner-submitted information. No agency verification is attested for this record.'}
          </p>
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
