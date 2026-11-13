import { describe, expect, it, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, act } from '@testing-library/react'
import { createElement } from 'react'
import type { SavedLocation } from '@/api/lands.api'
import { createLandReport } from '@/lib/land-report'

const mocks = vi.hoisted(() => ({ post: vi.fn(), addPending: vi.fn(), offline: false }))
vi.mock('@/api/axios', () => ({ default: { post: mocks.post } }))
vi.mock('@/services/syncService', () => ({ syncService: { addPending: mocks.addPending } }))
vi.mock('@/stores/network.store', () => ({ useNetworkStore: (select: (s: { isOffline: boolean }) => boolean) => select({ isOffline: mocks.offline }) }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
import { useCreateLand } from '@/hooks/useLands'

describe('Saving land', () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.offline = false })
  const wrapper = ({ children }: { children: React.ReactNode }) => createElement(QueryClientProvider, { client: new QueryClient({ defaultOptions: { mutations: { retry: false } } }), children })
  it('does not report a rejected online save as a successful offline save', async () => {
    mocks.post.mockRejectedValue(new Error('Permission denied'))
    const { result } = renderHook(() => useCreateLand(), { wrapper })
    await act(async () => { await expect(result.current.mutateAsync({ title: 'Test parcel' })).rejects.toThrow('Permission denied') })
    expect(mocks.addPending).not.toHaveBeenCalled()
  })
  it('queues land only when working offline', async () => {
    mocks.offline = true; mocks.addPending.mockResolvedValue('local-1')
    const { result } = renderHook(() => useCreateLand(), { wrapper })
    await act(async () => { expect(await result.current.mutateAsync({ title: 'Offline parcel' })).toMatchObject({ localId: 'local-1' }) })
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.addPending).toHaveBeenCalledOnce()
  })
})

describe('PDF reports', () => {
  it('keeps more than 25 boundary vertices and paginates long descriptions', () => {
    const ring: [number, number][] = Array.from({ length: 80 }, (_, i) => [13 + Math.cos(i / 80 * Math.PI * 2) / 100, 52 + Math.sin(i / 80 * Math.PI * 2) / 100])
    ring.push(ring[0])
    const land = { title: 'Large parcel', description: 'Long land description. '.repeat(300), area_sqm: 10000, area_hectares: 1, area_acres: 2.47, center_lat: 52, center_lon: 13 } as SavedLocation
    const pdf = createLandReport(land, ring)
    expect(pdf.getNumberOfPages()).toBeGreaterThan(2)
    expect(pdf.output()).toContain('80. ')
  })
})