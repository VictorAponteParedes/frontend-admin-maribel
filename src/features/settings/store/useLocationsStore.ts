import { create } from 'zustand';
import {
  CityLocation,
  DepartmentLocation,
  locationsService,
} from '../services/locations.service';
import { toast } from '@/store/useToastStore';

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
          : 'Error al cargar departamentos y ciudades.';
      set({ error: message, isLoading: false });
      toast.error('Error', message);
    }
  },

  updateDepartment: async (id, payload) => {
    try {
      const updated = await locationsService.updateDepartment(id, payload);
      set((state) => ({
        departments: state.departments.map((d) => (d.id === id ? updated : d)),
      }));
      toast.success(
        'Departamento actualizado',
        `Se guardaron los cambios de ${updated.name}.`
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo actualizar el departamento.';
      toast.error('Error', message);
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
      toast.success('Ciudad agregada', `"${created.name}" fue creada con éxito.`);
      return created;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo agregar la ciudad.';
      toast.error('Error', message);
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
      toast.success('Ciudad actualizada', `Se actualizó "${updated.name}".`);
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo actualizar la ciudad.';
      toast.error('Error', message);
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
      toast.success('Ciudad eliminada', 'La ciudad se eliminó correctamente.');
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo eliminar la ciudad.';
      toast.error('Error', message);
      return false;
    }
  },
}));
