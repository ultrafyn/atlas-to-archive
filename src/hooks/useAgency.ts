import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from '@/api/axios'
import { toast } from 'sonner'
import { agencyAPI, type AgencyRole } from '@/api/agency.api'
import type { SavedLocation } from '@/api/lands.api'

const errMessage = (error: unknown, fallback: string) => {
  const axiosError = error as AxiosError<{ detail?: string }>
  return axiosError?.response?.data?.detail || fallback
}

export const useAgencies = () =>
  useQuery({
    queryKey: ['agencies'],
    queryFn: async () => (await agencyAPI.listAgencies()).data,
  })

export const useCreateAgency = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => (await agencyAPI.createAgency(name)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agencies'] })
      toast.success('Agency created')
    },
    onError: (error) => toast.error(errMessage(error, 'Failed to create agency')),
  })
}

export const useAgencyRecords = (agencyId: number | undefined, search: string) =>
  useQuery({
    queryKey: ['agency-records', agencyId, search],
    queryFn: async () => (await agencyAPI.listRecords(agencyId!, search)).data,
    enabled: !!agencyId,
  })

export const useAgencyMembers = (agencyId: number | undefined) =>
  useQuery({
    queryKey: ['agency-members', agencyId],
    queryFn: async () => (await agencyAPI.listMembers(agencyId!)).data,
    enabled: !!agencyId,
  })

export const useInviteMember = (agencyId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ email, role }: { email: string; role: AgencyRole }) =>
      (await agencyAPI.inviteMember(agencyId, email, role)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-members', agencyId] })
      queryClient.invalidateQueries({ queryKey: ['agencies'] })
      toast.success('Member invited')
    },
    onError: (error) => toast.error(errMessage(error, 'Failed to invite member')),
  })
}

export const useUpdateMember = (agencyId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ memberId, role }: { memberId: number; role: AgencyRole }) =>
      (await agencyAPI.updateMember(agencyId, memberId, role)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['agency-members', agencyId] }),
    onError: (error) => toast.error(errMessage(error, 'Failed to update member')),
  })
}

export const useRemoveMember = (agencyId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (memberId: number) => {
      await agencyAPI.removeMember(agencyId, memberId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-members', agencyId] })
      queryClient.invalidateQueries({ queryKey: ['agencies'] })
      toast.success('Member removed')
    },
    onError: (error) => toast.error(errMessage(error, 'Failed to remove member')),
  })
}

export const useCheckOverlap = (agencyId: number) =>
  useMutation({
    mutationFn: async ({
      polygon,
      excludeId,
    }: {
      polygon: Record<string, unknown>
      excludeId?: number
    }) => (await agencyAPI.checkOverlap(agencyId, polygon, excludeId)).data,
  })

export const useCreateAgencyRecord = (agencyId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<SavedLocation>) =>
      (await agencyAPI.createRecord({ ...data, agency: agencyId })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agency-records', agencyId] })
      queryClient.invalidateQueries({ queryKey: ['agencies'] })
    },
    onError: (error) => toast.error(errMessage(error, 'Failed to create record')),
  })
}
