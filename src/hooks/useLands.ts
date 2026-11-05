import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from '@/api/axios'
import apiClient from '@/api/axios'
import type { SavedLocation } from '@/api/lands.api'
import { toast } from 'sonner'
import { syncService } from '@/services/syncService'
import { useNetworkStore } from '@/stores/network.store'

export const useLands = () => {
  const isOffline = useNetworkStore((state) => state.isOffline)

  return useQuery({
    queryKey: ['lands'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/lands/')
        await syncService.refreshFromServer(response.data)
        return response.data
      } catch (error) {
        if (isOffline) {
          const localLands = await syncService.getAllLocal()
          return localLands
        }
        throw error
      }
    },
  })
}

export const useLandDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ['lands', id],
    queryFn: async () => {
      const response = await apiClient.get(`/api/lands/${id}/`)
      return response.data
    },
    enabled: !!id,
  })
}

export const useCreateLand = () => {
  const queryClient = useQueryClient()
  const isOffline = useNetworkStore((state) => state.isOffline)

  return useMutation({
    mutationFn: async (data: Partial<SavedLocation>) => {
      console.log('🔵 [API] POST /api/lands/', { title: data.title, area: data.area_sqm })

      const cleanData = {
        title: data.title || '',
        description: data.description || '',
        polygon: data.polygon || {},
        area_sqm: data.area_sqm || 0,
        center_lon: data.center_lon || 0,
        center_lat: data.center_lat || 0,
      }

      if (isOffline) {
        const localId = await syncService.addPending(cleanData)
        console.log('💾 [Offline] Saved to local storage:', localId)
        return { localId, ...data }
      }

      try {
        const response = await apiClient.post('/api/lands/', data)
        console.log('🟢 [API] Response received:', response.status)
        return response.data
      } catch (error) {
        console.error('🔴 [API] Request failed:', error)
        const localId = await syncService.addPending(cleanData)
        console.log('💾 [Fallback] Saved to local storage:', localId)
        return { localId, ...data }
      }
    },
    onSuccess: (data: any) => {
      console.log('✅ [Mutation] Success:', data.id || data.localId)
      queryClient.invalidateQueries({ queryKey: ['lands'] })
      toast.success(isOffline ? 'Saved offline' : 'Land saved successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to save land'
      console.error('❌ [Mutation] Error:', errorMsg)
      toast.error(errorMsg)
    },
  })
}

export const useUpdateLand = (id: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<SavedLocation>) => {
      const response = await apiClient.put(`/api/lands/${id}/`, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lands'] })
      queryClient.invalidateQueries({ queryKey: ['lands', id] })
      toast.success('Land updated successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      toast.error(error.response?.data?.detail || 'Failed to update land')
    },
  })
}

export const useDeleteLand = () => {
  const queryClient = useQueryClient()
  const isOffline = useNetworkStore((state) => state.isOffline)

  return useMutation({
    mutationFn: async (id: string) => {
      console.log('🔵 [Delete] Starting delete for land ID:', id, 'Offline:', isOffline)

      if (isOffline) {
        const lands = queryClient.getQueryData<any[]>(['lands'])
        console.log('📡 [Delete] Offline mode - Available lands:', lands?.length || 0)
        const landToDelete = lands?.find((l) => l.id === parseInt(id))
        console.log('🔍 [Delete] Found land to delete:', landToDelete?.id, landToDelete?.title)
        if (landToDelete?.localId) {
          await syncService.markDeleted(landToDelete.localId)
          console.log('✅ [Delete] Marked as deleted in sync service')
        }
        return
      }

      const url = `/api/lands/${id}/`
      console.log('🌐 [Delete] Making DELETE request to:', url)
      const response = await apiClient.delete(url)
      console.log('🟢 [Delete] Response received:', response.status)
      return response.data
    },
    onSuccess: (data) => {
      console.log('✅ [Delete] Success callback triggered', data)
      queryClient.invalidateQueries({ queryKey: ['lands'] })
      toast.success('Land deleted successfully!')
    },
    onError: (error: AxiosError<{ detail: string }>) => {
      console.error('❌ [Delete] Error callback triggered:', error)
      const errorMsg = error.response?.data?.detail || error.message || 'Failed to delete land'
      console.error('❌ [Delete] Error message:', errorMsg)
      toast.error(errorMsg)
    },
  })
}
