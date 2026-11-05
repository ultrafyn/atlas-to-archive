import apiClient from './axios'
import type { SavedLocation } from './lands.api'

export type AgencyRole = 'admin' | 'agent' | 'viewer'

export interface Agency {
  id: number
  name: string
  slug: string
  subscription_tier: string
  created_at: string
  my_role: AgencyRole | null
  member_count: number
  record_count: number
}

export interface AgencyMembership {
  id: number
  email: string
  role: AgencyRole
  status: 'active' | 'invited'
  invited_by_email: string | null
  created_at: string
}

export interface ConflictRecord {
  id: number
  title: string
  file_number: string
  owner_name: string
  area_sqm: number
}

export interface OverlapResult {
  conflicts: ConflictRecord[]
  count: number
}

export const agencyAPI = {
  listAgencies: () => apiClient.get<Agency[]>('/api/agencies/'),

  createAgency: (name: string) => apiClient.post<Agency>('/api/agencies/', { name }),

  getAgency: (id: number) => apiClient.get<Agency>(`/api/agencies/${id}/`),

  listMembers: (agencyId: number) =>
    apiClient.get<AgencyMembership[]>(`/api/agencies/${agencyId}/members/`),

  inviteMember: (agencyId: number, email: string, role: AgencyRole) =>
    apiClient.post<AgencyMembership>(`/api/agencies/${agencyId}/members/`, { email, role }),

  updateMember: (agencyId: number, memberId: number, role: AgencyRole) =>
    apiClient.patch<AgencyMembership>(`/api/agencies/${agencyId}/members/${memberId}/`, { role }),

  removeMember: (agencyId: number, memberId: number) =>
    apiClient.delete(`/api/agencies/${agencyId}/members/${memberId}/`),

  // Records are SavedLocations scoped to the agency (reuses the lands endpoint).
  listRecords: (agencyId: number, search?: string) =>
    apiClient.get<SavedLocation[]>('/api/lands/', {
      params: { agency: agencyId, ...(search ? { search } : {}) },
    }),

  createRecord: (data: Partial<SavedLocation>) =>
    apiClient.post<SavedLocation>('/api/lands/', data),

  checkOverlap: (agencyId: number, polygon: Record<string, unknown>, excludeId?: number) =>
    apiClient.post<OverlapResult>(`/api/agencies/${agencyId}/check-overlap/`, {
      polygon,
      ...(excludeId ? { exclude_id: excludeId } : {}),
    }),
}
