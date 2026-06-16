import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { queryKeys } from '../../utils/queryKeys';

const fetchReportPreview = async (params) => {
  const { data } = await apiClient.get('/api/reports/preview', { params });
  return data;
};

export const useReportPreview = (params, enabled = false) => {
  return useQuery({
    queryKey: queryKeys.reports.preview(params),
    queryFn: () => fetchReportPreview(params),
    enabled,
  });
};

export const downloadReportCsv = async (params) => {
  const response = await apiClient.get('/api/reports/export/csv', {
    params,
    responseType: 'blob',
  });
  const url      = window.URL.createObjectURL(new Blob([response.data]));
  const link     = document.createElement('a');
  link.href      = url;
  link.download  = `${params.type}-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
