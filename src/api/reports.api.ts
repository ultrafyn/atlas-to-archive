import apiClient from './axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Report {
  id: number;
  location: number;
  location_title: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  pdf: string | null;
  metadata: Record<string, unknown>;
  error_message: string;
  created_at: string;
  completed_at: string | null;
}

export const reportsAPI = {
  generateReport: (locationId: number, title?: string, includeElevation?: boolean) =>
    apiClient.post<Report>('/api/reports/generate/', {
      location_id: locationId,
      title: title || 'Land Report',
      include_elevation: includeElevation !== false,
      include_measurements: true,
    }),

  listReports: () =>
    apiClient.get<Report[]>('/api/reports/'),

  getReport: (id: number) =>
    apiClient.get<Report>(`/api/reports/${id}/`),

  getReportStatus: (id: number) =>
    apiClient.get(`/api/reports/${id}/status/`),

  downloadReport: (id: number) =>
    apiClient.get(`/api/reports/${id}/download/`, { responseType: 'blob' }),
};

export const useGenerateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { locationId: number; title?: string }) =>
      reportsAPI.generateReport(data.locationId, data.title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
};

export const useListReports = () => {
  return useQuery({
    queryKey: ['reports'],
    queryFn: () => reportsAPI.listReports().then(r => r.data),
  });
};

export const useReportStatus = (reportId: number | null) => {
  return useQuery<Report>({
    queryKey: ['report', reportId, 'status'],
    queryFn: async () => {
      if (reportId === null) throw new Error('No report selected');
      const response = await reportsAPI.getReportStatus(reportId);
      return response.data as Report;
    },
    enabled: reportId !== null,
    refetchInterval: (query) => {
      const data = query.state.data as Report | undefined;
      if (data?.status === 'completed' || data?.status === 'failed') {
        return false;
      }
      return 2000;
    },
  });
};

export const useDownloadReport = () => {
  return useMutation({
    mutationFn: (reportId: number) => reportsAPI.downloadReport(reportId),
    onSuccess: (response: { data: Blob }, reportId: number) => {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onError: (error: Error) => toast.error(error.message),
  });
};
