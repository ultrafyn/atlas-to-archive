export interface DirectionStep {
  distance: number
  duration: number
  name: string
  instruction: string
  wayName?: string
}

export interface DirectionRoute {
  distance: number
  duration: number
  geometry: {
    coordinates: [number, number][]
    type: string
  }
  legs: Array<{
    distance: number
    duration: number
    steps: DirectionStep[]
  }>
}

export interface DirectionResponse {
  routes: DirectionRoute[]
  waypoints: Array<{
    distance: number
    name: string
    location: [number, number]
  }>
  code: string
}
