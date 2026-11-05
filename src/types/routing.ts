export const ROUTING_MODES = ['driving', 'walking', 'cycling'] as const
export type RoutingMode = typeof ROUTING_MODES[number]

export interface RoutingRequest {
  start: [number, number]
  end: [number, number]
  profile: RoutingMode
}
