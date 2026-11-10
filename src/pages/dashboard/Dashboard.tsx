import { useNavigate } from '@/lib/router-compat'
import { useAuthStore } from '@/stores/auth.store'
import { useLands } from '@/hooks/useLands'
import type { SavedLocation } from '@/api/lands.api'
import { Button } from '@/components/ui/button'
import { Map, MapPinned, Building2, PenLine, CheckCircle2, Clock, Ruler, ArrowUpRight, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react'

export const ProtectedDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { data = [], isLoading, isError, refetch } = useLands()
  const lands: SavedLocation[] = data
  const verified = lands.filter((l) => l.verification_status === 'verified').length
  const pending = lands.filter((l) => !l.verification_status || l.verification_status === 'pending').length
  const hectares = lands.reduce((s, l) => s + (l.area_hectares ?? (l.area_sqm || 0) / 10000), 0)
  const recent = [...lands].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5)
  const stats = [
    { label: 'Land records', value: lands.length, icon: MapPinned, color: 'text-primary bg-secondary' },
    { label: 'Verified lands', value: verified, icon: CheckCircle2, color: 'text-success bg-success/10' },
    { label: 'Pending review', value: pending, icon: Clock, color: 'text-warning bg-warning/10' },
    { label: 'Total mapped area', value: hectares.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 }), unit: 'ha', icon: Ruler, color: 'text-primary bg-secondary' },
  ]

  return (
    <div className="dashboard-modern mx-auto w-full max-w-7xl px-5 py-8 font-sans tracking-normal sm:px-8 lg:px-10">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Your workspace</p>
          <h1 className="font-heading text-3xl font-semibold leading-tight text-foreground">Land overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Welcome back{user?.username ? `, ${user.username}` : ''}.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="h-10" onClick={() => navigate('/map')}><Map /> Open map</Button>
          <Button className="h-10" onClick={() => navigate('/map')}><PenLine /> Draw new land</Button>
        </div>
      </div>

      {isError && <div role="alert" className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground"><AlertCircle className="size-5 text-destructive" /><span className="flex-1">Your land records couldn’t be loaded.</span><Button variant="outline" size="sm" onClick={() => void refetch()}><RefreshCw /> Retry</Button></div>}

      <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <span className={`mb-4 flex size-9 items-center justify-center rounded-md ${s.color}`}><s.icon size={18} /></span>
            <p className="mb-2 text-xs font-medium text-muted-foreground sm:text-sm">{s.label}</p>
            <div className="flex min-h-9 flex-wrap items-baseline gap-2 font-heading text-3xl font-semibold tabular-nums text-foreground">
              {isLoading ? <span className="h-8 w-16 animate-pulse rounded bg-muted" /> : isError ? '—' : <>{s.value}{s.unit && <span className="text-sm font-medium text-muted-foreground">{s.unit}</span>}</>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
        <section className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-semibold text-foreground">Recent lands</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/lands')}>View all <ArrowRight /></Button>
          </div>
          {isLoading ? <div aria-label="Loading land records" className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />)}</div> : isError ? <div className="border-y border-border py-12 text-center text-sm text-muted-foreground">Land records unavailable</div> : recent.length === 0 ? (
            <div className="flex flex-col items-center border-y border-border px-5 py-14 text-center">
              <MapPinned className="mb-4 size-10 text-primary" />
              <h3 className="font-heading text-lg font-medium text-foreground">No land records yet</h3>
              <Button className="mt-5" onClick={() => navigate('/map')}><PenLine /> Draw your first land</Button>
            </div>
          ) : <div className="border-t border-border">
            {recent.map((land) => <Button key={land.id ?? land.localId} variant="ghost" onClick={() => navigate(`/lands/${land.id}`)} className="h-auto w-full justify-start gap-4 whitespace-normal rounded-none border-b border-border px-0 py-5 text-left hover:bg-accent/40 sm:px-2">
              <span className="size-16 shrink-0 [&_svg]:size-16"><BoundaryPreview polygon={land.polygon} /></span>
              <span className="min-w-0 flex-1">
                <span className="mb-1 block truncate text-base font-semibold text-foreground">{land.title || 'Untitled land'}</span>
                <span className="mb-2 block truncate text-xs font-normal text-muted-foreground">{land.human_readable_address || 'Address unavailable'}</span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-normal text-muted-foreground"><span>{((land.area_hectares ?? land.area_sqm / 10000) || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })} ha</span><span className="hidden sm:inline">{new Date(land.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span><StatusBadge status={land.verification_status} /></span>
              </span>
              <ArrowUpRight className="shrink-0 text-muted-foreground" />
            </Button>)}
          </div>}
        </section>
        <aside className="min-w-0 border-t border-border pt-6 lg:border-t-0 lg:border-l lg:pl-7 lg:pt-0">
          <h2 className="mb-5 font-heading text-xl font-semibold text-foreground">Verification</h2>
          <div className="mb-6 flex items-baseline gap-2"><span className="font-heading text-3xl font-semibold tabular-nums text-foreground">{isLoading || isError ? '—' : lands.length ? Math.round(verified / lands.length * 100) : 0}%</span><span className="text-sm text-muted-foreground">verified</span></div>
          <div className="space-y-4 text-sm">
            {[{label:'Verified', count:verified, color:'text-success'}, {label:'Pending review', count:pending, color:'text-warning'}, {label:'Other statuses', count:lands.length - verified - pending, color:'text-muted-foreground'}].map(s => <div key={s.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-muted-foreground"><span className={`size-2 rounded-full bg-current ${s.color}`} />{s.label}</span><span className="font-semibold tabular-nums text-foreground">{isLoading || isError ? '—' : s.count}</span></div>)}
          </div>
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="mb-3 font-heading text-base font-semibold text-foreground">Workspace</h2>
            {[{icon: MapPinned, title:'My lands', path:'/lands'}, {icon: Building2, title:'Agency portal', path:'/agency'}].map(q => <Button key={q.path} variant="ghost" onClick={() => navigate(q.path)} className="h-11 w-full justify-start px-0"><q.icon className="text-primary" /><span className="flex-1 text-left">{q.title}</span><ArrowUpRight className="text-muted-foreground" /></Button>)}
          </div>
        </aside>
      </div>
    </div>
  )
}

function BoundaryPreview({ polygon }: { polygon: Record<string, unknown> }) {
  const geometry = polygon?.type === 'Feature' ? polygon.geometry as Record<string, unknown> | undefined : polygon
  const coordinates = geometry?.coordinates
  const ring = Array.isArray(coordinates) && Array.isArray(coordinates[0]) ? coordinates[0].filter((p: unknown) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) as number[][] : []
  if (ring.length < 3) return <span className="flex size-16 shrink-0 items-center justify-center rounded-md bg-secondary text-primary"><MapPinned /></span>
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1])
  const minX = Math.min(...xs), minY = Math.min(...ys)
  const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 0.0000001)
  const points = ring.map(p => `${12 + (p[0] - minX) / span * 40},${52 - (p[1] - minY) / span * 40}`).join(' ')
  return <svg aria-label="Saved land boundary" viewBox="0 0 64 64" className="size-16 shrink-0 rounded-md bg-secondary text-primary"><path d="M0 16H64M0 32H64M0 48H64M16 0V64M32 0V64M48 0V64" className="stroke-border" strokeWidth="0.5" /><polygon points={points} fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
}

function StatusBadge({ status }: { status?: string }) {
  const s = status || 'pending'
  const cls = s === 'verified' ? 'bg-success/10 text-success' : s === 'rejected' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium capitalize ${cls}`}>{s === 'verified' ? <CheckCircle2 className="size-3" /> : s === 'pending' ? <Clock className="size-3" /> : null}{s}</span>
}

export default ProtectedDashboard
