import apiClient from './axios';
import { useQuery } from '@tanstack/react-query';

export interface ElevationProfile {
  vertex: number;
  latitude: number;
  longitude: number;
  elevation_m: number;
}

export interface ElevationStats {
  min: number;
  max: number;
  avg: number;
  range: number;
}

export interface TerrainAnalysis {
  location_id: number;
  title: string;
  area_sqm: number;
  elevation_profile: ElevationProfile[];
  elevation_stats: ElevationStats;
  terrain_difficulty: 'flat' | 'rolling' | 'hilly' | 'mountainous';
}

export const terrainAPI = {
  getTerrainAnalysis: (locationId: number) =>
    apiClient.get<TerrainAnalysis>(`/api/lands/${locationId}/terrain/`),
};

export const useTerrainAnalysis = (locationId: number | null) => {
  return useQuery({
    queryKey: ['terrain', locationId],
    queryFn: () => terrainAPI.getTerrainAnalysis(locationId!).then(r => r.data),
    enabled: !!locationId,
  });
};
