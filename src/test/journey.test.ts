import { describe, expect, it } from 'vitest'
import { ARRIVAL_RADIUS_KM, distanceToDestinationKm } from '@/lib/journey'

describe('journey tracking', () => {
  it('measures remaining distance to the land', () => {
    expect(distanceToDestinationKm({ lat: 52.51, lon: 13.43 }, { lat: 52.51, lon: 13.45 })).toBeCloseTo(1.35, 1)
  })
  it('counts as arrived only within 50 metres', () => {
    expect(distanceToDestinationKm({ lat: 52.51, lon: 13.4495 }, { lat: 52.51, lon: 13.45 })).toBeLessThan(ARRIVAL_RADIUS_KM)
    expect(distanceToDestinationKm({ lat: 52.51, lon: 13.448 }, { lat: 52.51, lon: 13.45 })).toBeGreaterThan(ARRIVAL_RADIUS_KM)
  })
})
