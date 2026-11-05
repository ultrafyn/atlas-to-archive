import { useMutation } from '@tanstack/react-query'
import { directionsAPI } from '@/api/directions.api'
import { useDirectionsStore } from '@/stores/directions.store'
import { toast } from 'sonner'

export const useGetDirections = () => {
  const setRoute = useDirectionsStore((state) => state.setRoute)
  const setLoading = useDirectionsStore((state) => state.setLoading)
  const setError = useDirectionsStore((state) => state.setError)

  return useMutation({
    mutationFn: async ({
      start,
      end,
      profile = 'driving',
    }: {
      start: [number, number]
      end: [number, number]
      profile?: 'driving' | 'walking' | 'cycling'
    }) => {
      setLoading(true)
      setError(null)
      try {
        const response = await directionsAPI.getDirections(start, end, profile)

        if (response.code !== 'Ok' || !response.routes.length) {
          throw new Error('No route found')
        }

        const route = response.routes[0]
        setRoute(route)
        console.log(`🛣️ Route calculated: ${(route.distance / 1000).toFixed(1)}km, ${Math.round(route.duration / 60)}min`)
        return route
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Failed to get directions'
        setError(errorMsg)
        toast.error(errorMsg)
        throw error
      } finally {
        setLoading(false)
      }
    },
  })
}
