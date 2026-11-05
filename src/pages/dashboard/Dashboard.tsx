import { useNavigate } from '@/lib/router-compat'
import { useAuthStore } from '@/stores/auth.store'
import { useLands } from '@/hooks/useLands'
import { Map, MapPinned, Building2, PenLine, CheckCircle2, Clock, Ruler, ArrowRight } from 'lucide-react'

export const ProtectedDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { data: lands = [], isLoading } = useLands()

  const verified = lands.filter((l: any) => l.verification_status === 'verified').length
  const pending = lands.filter((l: any) => !l.verification_status || l.verification_status === 'pending').length
  const hectares = lands.reduce((s: number, l: any) => s + (l.area_hectares ?? (l.area_sqm || 0) / 10000), 0)
  const recent = [...lands].sort((a: any, b: any) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 5)

  const stats = [
    { label: 'Total lands', value: lands.length, icon: MapPinned },
    { label: 'Verified', value: verified, icon: CheckCircle2 },
    { label: 'Pending review', value: pending, icon: Clock },
    { label: 'Total area', value: `${hectares.toFixed(2)} ha`, icon: Ruler },
  ]

  const name = user?.email?.split('@')[0]

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">Welcome back{name ? `, ${name}` : ''}</h1>
          <p className="mt-1 text-muted-foreground">Here's an overview of your land records.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate('/map')} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            <PenLine size={16} /> Draw new land
          </button>
          <button type="button" onClick={() => navigate('/lands')} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-accent">
            View lands
          </button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm font-medium">{s.label}</span>
              <s.icon size={18} />
            </div>
            <div className="mt-3 font-heading text-2xl font-semibold tabular-nums text-foreground">
              {isLoading ? <span className="inline-block h-7 w-12 animate-pulse rounded bg-muted" /> : s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">Recent lands</h2>
            <button type="button" onClick={() => navigate('/lands')} className="text-sm font-medium text-primary hover:underline">See all</button>
          </div>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-12 text-center">
              <MapPinned className="mb-3 text-muted-foreground" size={28} />
              <p className="font-medium text-foreground">No lands yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Open the map and draw your first boundary.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((l: any) => (
                <li key={l.id}>
                  <button type="button" onClick={() => navigate(`/lands/${l.id}`)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-accent/60">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><MapPinned size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">{l.name || 'Untitled land'}</span>
                      <span className="block truncate text-xs text-muted-foreground">{l.human_readable_address || new Date(l.created_at).toLocaleDateString()}</span>
                    </span>
                    <StatusBadge status={l.verification_status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3">
          {[
            { icon: Map, title: 'Interactive map', desc: 'Draw, measure and search locations', path: '/map' },
            { icon: MapPinned, title: 'My lands', desc: 'Reports, sharing and terrain', path: '/lands' },
            { icon: Building2, title: 'Agency portal', desc: 'Members, records and verification', path: '/agency' },
          ].map((q) => (
            <button key={q.title} type="button" onClick={() => navigate(q.path)} className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition hover:border-primary/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><q.icon size={18} /></span>
              <span className="flex-1">
                <span className="block font-medium text-foreground">{q.title}</span>
                <span className="block text-xs text-muted-foreground">{q.desc}</span>
              </span>
              <ArrowRight size={16} className="text-muted-foreground transition group-hover:translate-x-0.5" />
            </button>
          ))}
        </section>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status?: string }) {
  const s = status || 'pending'
  const cls = s === 'verified' ? 'bg-success/15 text-success' : s === 'rejected' ? 'bg-destructive/15 text-destructive' : 'bg-warning/15 text-warning'
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>{s}</span>
}

export default ProtectedDashboard
