import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from '@/api/axios'
import apiClient from '@/api/axios'
import { toast } from 'sonner'

export interface LegalDocument {
  id: number
  document_type: 'survey_plan' | 'title_deed' | 'registration_cert' | 'other'
  document_type_display: string
  document_name: string
  document_file: string
  file_size: number
  uploaded_by_email: string
  created_at: string
  updated_at: string
}

export const useLegalDocuments = (locationId: number) => {
  return useQuery({
    queryKey: ['legal-documents', locationId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/lands/${locationId}/legal-documents/`)
      return response.data as LegalDocument[]
    },
    enabled: !!locationId,
  })
}

export const useUploadLegalDocument = (locationId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiClient.post(
        `/api/lands/${locationId}/legal-documents/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-documents', locationId] })
      toast.success('Document uploaded successfully')
    },
    onError: (error: unknown) => {
      const axiosError = error as AxiosError<{ detail?: string }>
      const message = axiosError?.response?.data?.detail || 'Failed to upload document'
      toast.error(message)
    },
  })
}

export const useDeleteLegalDocument = (locationId: number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (documentId: number) => {
      console.log('🔵 [Delete Document] Deleting document', documentId, 'from location', locationId)
      await apiClient.delete(`/api/lands/${locationId}/legal-documents/${documentId}/`)
      console.log('🟢 [Delete Document] Success')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-documents', locationId] })
      toast.success('Document deleted successfully')
    },
    onError: (error: unknown) => {
      const axiosError = error as AxiosError<{ detail?: string }>
      const message = axiosError?.response?.data?.detail || 'Failed to delete document'
      console.error('❌ [Delete Document] Error:', message, axiosError)
      toast.error(message)
    },
  })
}
