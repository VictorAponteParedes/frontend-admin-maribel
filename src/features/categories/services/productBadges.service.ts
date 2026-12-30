import { httpClient } from '@/lib/httpClient';
import {
  CreateProductBadgePayload,
  ProductBadge,
  UpdateProductBadgePayload,
} from '../types/productBadge.types';

export const productBadgesService = {
  fetchBadges: async (activeOnly = false): Promise<ProductBadge[]> => {
    const response = await httpClient.get('/products/badges', {
      params: activeOnly ? { activeOnly: 'true' } : undefined,
    });
    return response.data?.data || response.data || [];
  },

  createBadge: async (
    payload: CreateProductBadgePayload
  ): Promise<ProductBadge> => {
    const response = await httpClient.post('/products/badges', payload);
    return response.data?.data || response.data;
  },

  updateBadge: async (
    id: string,
    payload: UpdateProductBadgePayload
  ): Promise<ProductBadge> => {
    const response = await httpClient.patch(`/products/badges/${id}`, payload);
    return response.data?.data || response.data;
  },

  deleteBadge: async (id: string): Promise<{ id: string; deleted: boolean }> => {
    const response = await httpClient.delete(`/products/badges/${id}`);
    return response.data?.data || response.data;
  },
};
