// Renders a ported screen only in the browser. The screens use Mapbox, IndexedDB
// and other browser-only libraries, so their modules are imported lazily after hydration.
import { ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, type ComponentType } from 'react'

const Shell = lazy(() => import('@/components/AppShell'))
const Loader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-700 rounded-full animate-spin" />
  </div>
)

export function clientPage(load: () => Promise<{ default: ComponentType }>, opts: { requireAuth?: boolean } = {}) {
  const Page = lazy(load)
  return function ClientPage() {
    return (
      <ClientOnly fallback={<Loader />}>
        <Suspense fallback={<Loader />}>
          <Shell requireAuth={opts.requireAuth}>
            <Page />
          </Shell>
        </Suspense>
      </ClientOnly>
    )
  }
}
