import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from '@/api/axios'
import { beaconsAPI, type Beacon } from '@/api/lands.api'
import { toast } from 'sonner'

export const useBeacons = (locationId: number | undefined) => {
  return useQuery({
    queryKey: ['beacons', locationId],
    queryFn: async () => {
      if (!locationId) return []
      const response = await beaconsAPI.listBeacons(locationId)
      return response.data
    },
    enabled: !!locationId,
  })
}

export const useCreateBeacon = (locationId: number | undefined) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<Beacon>) => {
      if (!locationId) throw new Error('Location ID is required')
      const response = await beaconsAPI.createBeacon(locationId, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beacons', locationId] })
      toast.success('Beacon added successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to add beacon'
      toast.error(errorMsg)
    },
  })
}

export const useUpdateBeacon = (locationId: number | undefined, beaconId: number | undefined) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<Beacon>) => {
      if (!locationId || !beaconId) throw new Error('Location ID and Beacon ID are required')
      const response = await beaconsAPI.updateBeacon(locationId, beaconId, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beacons', locationId] })
      toast.success('Beacon updated successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to update beacon'
      toast.error(errorMsg)
    },
  })
}

export const useDeleteBeacon = (locationId: number | undefined) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (beaconId: number) => {
      if (!locationId) throw new Error('Location ID is required')
      console.log('🔵 [Delete Beacon] Deleting beacon', beaconId, 'from location', locationId)
      await beaconsAPI.deleteBeacon(locationId, beaconId)
      console.log('🟢 [Delete Beacon] Success')
    },
    onSuccess: () => {
      console.log('✅ [Delete Beacon] Success callback triggered')
      queryClient.invalidateQueries({ queryKey: ['beacons', locationId] })
      toast.success('Beacon deleted successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to delete beacon'
      console.error('❌ [Delete Beacon] Error:', errorMsg, error)
      toast.error(errorMsg)
    },
  })
}
