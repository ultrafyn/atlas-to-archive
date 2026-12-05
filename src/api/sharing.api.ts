import apiClient from './axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SavedLocation } from './lands.api';

export interface SharedLink {
  id: number;
  token: string;
  location: SavedLocation;
  is_active: boolean;
  expires_at: string | null;
  view_count: number;
  created_at: string;
  is_expired: boolean;
  share_url: string;
}

export const sharingAPI = {
  createShareLink: (locationId: number, expiresInDays?: number | null) =>
    apiClient.post<SharedLink>('/api/sharing/links/', {
      location_id: locationId,
      expires_in_days: expiresInDays,
    }),

  listShareLinks: () =>
    apiClient.get<SharedLink[]>('/api/sharing/links/'),

  getShareLink: (token: string) =>
    apiClient.get<SharedLink>(`/api/sharing/links/${token}/`),

  revokeShareLink: (token: string) =>
    apiClient.post(`/api/sharing/links/${token}/revoke/`),

  deleteShareLink: (token: string) =>
    apiClient.delete(`/api/sharing/links/${token}/`),

  viewSharedLocation: (token: string) =>
    apiClient.get(`/api/sharing/view/${token}/`, {
      headers: { Authorization: '' },
    }),
};

export const useCreateShareLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { locationId: number; expiresInDays?: number | null }) =>
      sharingAPI.createShareLink(data.locationId, data.expiresInDays),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharing', 'links'] });
    },
  });
};

export const useListShareLinks = () => {
  return useQuery({
    queryKey: ['sharing', 'links'],
    queryFn: () => sharingAPI.listShareLinks().then(r => r.data),
  });
};

export const useRevokeShareLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => sharingAPI.revokeShareLink(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharing', 'links'] });
    },
  });
};

export const useDeleteShareLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => sharingAPI.deleteShareLink(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharing', 'links'] });
    },
  });
};

export const useViewSharedLocation = (token: string) => {
  return useQuery({
    queryKey: ['sharing', 'view', token],
    queryFn: () => sharingAPI.viewSharedLocation(token).then(r => r.data),
    enabled: !!token,
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 30_000,
  });
};
