import apiClient from './axios';

export interface SavedLocation {
  id: number;
  title: string;
  description: string;
  polygon: Record<string, unknown>;
  area_sqm: number;
  area_hectares?: number;
  area_acres?: number;
  center_lon: number;
  center_lat: number;
  created_at: string;
  updated_at: string;
  owner_email: string;
  human_readable_address?: string;
  elevation_m?: number;
  terrain_difficulty?: string;
  primary_land_use?: string;
  verification_status?: string;
  verification_status_display?: string;
  government_registration_id?: string;
  // Agency / EDMS
  agency?: number | null;
  agency_name?: string;
  file_number?: string;
  owner_name?: string;
  owner_contact?: string;
  document_count?: number;
  view_count?: number;
  share_slug?: string;
  last_viewed_at?: string;
  is_private?: boolean;
  beacons?: Beacon[];
  legal_documents?: LegalDocument[];
  activity_log?: ActivityLog[];
  authorized_viewers?: AuthorizedViewer[];
  localId?: string;
  syncStatus?: 'synced' | 'pending' | 'deleted';
}

export interface LegalDocument {
  id: number;
  document_type: string;
  document_type_display: string;
  document_name: string;
  document_file: string;
  file_size: number;
  uploaded_by_email: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  action_display: string;
  user_email: string;
  details: string;
  created_at: string;
}

export interface AuthorizedViewer {
  id: number;
  authorized_email: string;
  granted_by_email: string;
  granted_at: string;
}

export interface Beacon {
  id: number;
  beacon_number: number;
  latitude: number;
  longitude: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export const landsAPI = {
  listLands: () =>
    apiClient.get<SavedLocation[]>('/api/lands/'),

  getLand: (id: number) =>
    apiClient.get<SavedLocation>(`/api/lands/${id}/`),

  createLand: (data: Partial<SavedLocation>) =>
    apiClient.post<SavedLocation>('/api/lands/', data),

  updateLand: (id: number, data: Partial<SavedLocation>) =>
    apiClient.put<SavedLocation>(`/api/lands/${id}/`, data),

  deleteLand: (id: number) =>
    apiClient.delete(`/api/lands/${id}/`),
};

export const beaconsAPI = {
  listBeacons: (locationId: number) =>
    apiClient.get<Beacon[]>(`/api/lands/${locationId}/beacons/`),

  getBeacon: (locationId: number, beaconId: number) =>
    apiClient.get<Beacon>(`/api/lands/${locationId}/beacons/${beaconId}/`),

  createBeacon: (locationId: number, data: Partial<Beacon>) =>
    apiClient.post<Beacon>(`/api/lands/${locationId}/beacons/`, data),

  updateBeacon: (locationId: number, beaconId: number, data: Partial<Beacon>) =>
    apiClient.patch<Beacon>(`/api/lands/${locationId}/beacons/${beaconId}/`, data),

  deleteBeacon: (locationId: number, beaconId: number) =>
    apiClient.delete(`/api/lands/${locationId}/beacons/${beaconId}/`),
};
