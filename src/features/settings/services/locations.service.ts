import { httpClient } from '@/lib/httpClient';

export interface CityLocation {
  id: string;
  departmentId: string;
  name: string;
  deliveryFee: number | null;
  effectiveDeliveryFee: number;
  isActive: boolean;
}

export interface DepartmentLocation {
  id: string;
  code: string;
  name: string;
  defaultDeliveryFee: number;
  isActive: boolean;
  displayOrder: number;
  cities: CityLocation[];
}

export const locationsService = {
  fetchDepartments: async (): Promise<DepartmentLocation[]> => {
    const response = await httpClient.get('/locations/departments');
    const data = response.data?.data ?? response.data;
    return Array.isArray(data) ? data : [];
  },

  updateDepartment: async (
    id: string,
    payload: {
      name?: string;
      defaultDeliveryFee?: number;
      isActive?: boolean;
      displayOrder?: number;
    }
  ): Promise<DepartmentLocation> => {
    const response = await httpClient.patch(`/locations/departments/${id}`, payload);
    return response.data?.data ?? response.data;
  },

  createCity: async (payload: {
    departmentId: string;
    name: string;
    deliveryFee?: number | null;
    isActive?: boolean;
  }): Promise<CityLocation> => {
    const response = await httpClient.post('/locations/cities', payload);
    return response.data?.data ?? response.data;
  },

  updateCity: async (
    id: string,
    payload: {
      name?: string;
      deliveryFee?: number | null;
      isActive?: boolean;
    }
  ): Promise<CityLocation> => {
    const response = await httpClient.patch(`/locations/cities/${id}`, payload);
    return response.data?.data ?? response.data;
  },

  deleteCity: async (id: string): Promise<void> => {
    await httpClient.delete(`/locations/cities/${id}`);
  },
};
