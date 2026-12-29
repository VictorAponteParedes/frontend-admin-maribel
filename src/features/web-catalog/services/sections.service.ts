import { httpClient } from '@/lib/httpClient';
import { WebSection, WebSectionPayload } from '../types/webCatalog.types';

export const sectionsService = {
  fetchSections: async (): Promise<WebSection[]> => {
    const response = await httpClient.get('/web-sections');
    const data = response.data?.data ?? response.data;
    return Array.isArray(data) ? data : [];
  },

  createSection: async (payload: WebSectionPayload): Promise<WebSection> => {
    const response = await httpClient.post('/web-sections', payload);
    return response.data?.data ?? response.data;
  },

  updateSection: async (
    id: string,
    payload: Partial<WebSectionPayload>
  ): Promise<WebSection> => {
    const response = await httpClient.patch(`/web-sections/${id}`, payload);
    return response.data?.data ?? response.data;
  },

  toggleSectionActive: async (id: string): Promise<WebSection> => {
    const response = await httpClient.patch(`/web-sections/${id}/toggle`);
    return response.data?.data ?? response.data;
  },

  deleteSection: async (id: string): Promise<void> => {
    await httpClient.delete(`/web-sections/${id}`);
  },
};
