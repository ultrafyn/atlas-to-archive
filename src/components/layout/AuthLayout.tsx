import type { ReactNode } from 'react'
import { Compass, ShieldCheck, Ruler, Share2 } from 'lucide-react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen w-full bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden p-12 text-sidebar-accent-foreground lg:flex lg:flex-col lg:justify-between" style={{ background: 'var(--gradient-hero)', padding: '3rem' }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" aria-hidden>
          <defs>
            <pattern id="contour" width="120" height="120" patternUnits="userSpaceOnUse">
              <path d="M0 60 Q30 20 60 60 T120 60" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M0 90 Q30 50 60 90 T120 90" fill="none" stroke="currentColor" strokeWidth="1" />
              <path d="M0 30 Q30 -10 60 30 T120 30" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#contour)" />
        </svg>
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-accent-foreground/15"><Compass size={18} /></span>
          <span className="font-heading text-lg font-semibold">LandLocator</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="font-heading text-4xl font-semibold leading-tight tracking-tight" style={{ color: 'var(--sidebar-accent-foreground)' }}>Map, measure and verify land with confidence.</h2>
          <ul className="mt-8 space-y-3 text-sm text-sidebar-accent-foreground/85">
            <li className="flex items-center gap-3"><Ruler size={16} /> Precise boundaries, area and terrain</li>
            <li className="flex items-center gap-3"><ShieldCheck size={16} /> Agency verification workflow</li>
            <li className="flex items-center gap-3"><Share2 size={16} /> Secure, expiring share links</li>
          </ul>
        </div>
        <p className="relative text-xs text-sidebar-accent-foreground/60">© {new Date().getFullYear()} LandLocator</p>
      </aside>
      <main className="flex items-center justify-center p-6 sm:p-10">{children}</main>
    </div>
  )
}
