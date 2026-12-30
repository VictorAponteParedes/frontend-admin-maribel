import { create } from 'zustand';
import {
  CityLocation,
  DepartmentLocation,
  locationsService,
} from '../services/locations.service';
import { toast } from '@/store/useToastStore';
import { t } from '@/locale';

interface LocationsState {
  departments: DepartmentLocation[];
  isLoading: boolean;
  error: string | null;
  fetchDepartments: () => Promise<void>;
  updateDepartment: (
    id: string,
    payload: {
      name?: string;
      defaultDeliveryFee?: number;
      isActive?: boolean;
      displayOrder?: number;
    }
  ) => Promise<boolean>;
  createCity: (payload: {
    departmentId: string;
    name: string;
    deliveryFee?: number | null;
  }) => Promise<CityLocation | null>;
  updateCity: (
    departmentId: string,
    cityId: string,
    payload: {
      name?: string;
      deliveryFee?: number | null;
      isActive?: boolean;
    }
  ) => Promise<boolean>;
  deleteCity: (departmentId: string, cityId: string) => Promise<boolean>;
}

export const useLocationsStore = create<LocationsState>((set) => ({
  departments: [],
  isLoading: false,
  error: null,

  fetchDepartments: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await locationsService.fetchDepartments();
      set({ departments: items, isLoading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t('settings.toasts.locationsFetchErrorFallback');
      set({ error: message, isLoading: false });
      toast.error(t('settings.toasts.locationsErrorTitle'), message);
    }
  },

  updateDepartment: async (id, payload) => {
    try {
      const updated = await locationsService.updateDepartment(id, payload);
      set((state) => ({
        departments: state.departments.map((d) => (d.id === id ? updated : d)),
      }));
      toast.success(
        t('settings.toasts.deptUpdatedTitle'),
        t('settings.toasts.deptUpdatedMessage', { name: updated.name })
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t('settings.toasts.deptUpdateErrorFallback');
      toast.error(t('settings.toasts.locationsErrorTitle'), message);
      return false;
    }
  },

  createCity: async (payload) => {
    try {
      const created = await locationsService.createCity(payload);
      set((state) => ({
        departments: state.departments.map((d) =>
          d.id === payload.departmentId
            ? {
                ...d,
                cities: [...d.cities, created].sort((a, b) =>
                  a.name.localeCompare(b.name, 'es')
                ),
              }
            : d
        ),
      }));
      toast.success(
        t('settings.toasts.cityCreatedTitle'),
        t('settings.toasts.cityCreatedMessage', { name: created.name })
      );
      return created;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t('settings.toasts.cityCreateErrorFallback');
      toast.error(t('settings.toasts.locationsErrorTitle'), message);
      return null;
    }
  },

  updateCity: async (departmentId, cityId, payload) => {
    try {
      const updated = await locationsService.updateCity(cityId, payload);
      set((state) => ({
        departments: state.departments.map((d) =>
          d.id === departmentId
            ? {
                ...d,
                cities: d.cities.map((c) => (c.id === cityId ? updated : c)),
              }
            : d
        ),
      }));
      toast.success(
        t('settings.toasts.cityUpdatedTitle'),
        t('settings.toasts.cityUpdatedMessage', { name: updated.name })
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t('settings.toasts.cityUpdateErrorFallback');
      toast.error(t('settings.toasts.locationsErrorTitle'), message);
      return false;
    }
  },

  deleteCity: async (departmentId, cityId) => {
    try {
      await locationsService.deleteCity(cityId);
      set((state) => ({
        departments: state.departments.map((d) =>
          d.id === departmentId
            ? { ...d, cities: d.cities.filter((c) => c.id !== cityId) }
            : d
        ),
      }));
      toast.success(
        t('settings.toasts.cityDeletedTitle'),
        t('settings.toasts.cityDeletedMessage')
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t('settings.toasts.cityDeleteErrorFallback');
      toast.error(t('settings.toasts.locationsErrorTitle'), message);
      return false;
    }
  },
}));
