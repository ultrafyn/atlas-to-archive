import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDirectionsStore } from '@/stores/directions.store'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('@/lib/router-compat', () => ({ useNavigate: () => navigate }))
vi.mock('@/hooks/useDirectionsTo', () => ({ useDirectionsToLocation: () => ({
  getDirectionsTo: async () => {
    useDirectionsStore.getState().setEndPoint([13.45, 52.51])
    useDirectionsStore.getState().setRoute({ distance: 1350, duration: 300, steps: [], geometry: { type: 'LineString', coordinates: [[13.43, 52.51], [13.45, 52.51]] } })
    return { success: true }
  },
}) }))
vi.mock('@/components/map/LocationSearchField', () => ({ LocationSearchField: ({ onResolve }: { onResolve: (point: [number, number], label: string) => void }) =>
  <input aria-label="Start location" onChange={() => onResolve([13.43, 52.51], 'Starting location')} />,
}))

import { DirectionsToLocation } from '@/components/lands/DirectionsToLocation'
import { JourneyTracker } from '@/components/map/JourneyTracker'

describe('land journey navigation', () => {
  beforeEach(() => { useDirectionsStore.getState().reset(); navigate.mockClear() })
  afterEach(cleanup)

  it('opens /map from Start Journey and starts the map GPS watcher with the same route', async () => {
    const watch = vi.fn(() => 7)
    const clearWatch = vi.fn()
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { watchPosition: watch, clearWatch } })
    const details = render(<DirectionsToLocation title="My land" latitude={52.51} longitude={13.45} />)
    fireEvent.change(screen.getByLabelText('Start location'), { target: { value: 'Starting location' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Directions' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Start Journey' })).toBeTruthy())
    const preparedRoute = useDirectionsStore.getState().route
    fireEvent.click(screen.getByRole('button', { name: 'Start Journey' }))
    expect(navigate).toHaveBeenCalledWith('/map')
    expect(useDirectionsStore.getState().journeyActive).toBe(true)
    details.unmount()
    expect(useDirectionsStore.getState().route).toBe(preparedRoute)
    render(<JourneyTracker map={null} />)
    expect(watch).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('region', { name: 'Active journey' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Stop Journey' }))
    expect(clearWatch).toHaveBeenCalledWith(7)
    expect(useDirectionsStore.getState().journeyActive).toBe(false)
  })

  it('does not activate a journey without a prepared route', () => {
    useDirectionsStore.getState().startJourney('My land')
    expect(useDirectionsStore.getState().journeyActive).toBe(false)
  })
})