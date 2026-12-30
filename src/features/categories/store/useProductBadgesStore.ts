import { create } from 'zustand';
import {
  CreateProductBadgePayload,
  ProductBadge,
  UpdateProductBadgePayload,
} from '../types/productBadge.types';
import { productBadgesService } from '../services/productBadges.service';
import { toast } from '@/store/useToastStore';

interface ProductBadgesState {
  badges: ProductBadge[];
  isLoading: boolean;
  error: string | null;
  fetchBadges: (force?: boolean) => Promise<void>;
  createBadge: (
    payload: CreateProductBadgePayload
  ) => Promise<ProductBadge | null>;
  updateBadge: (
    id: string,
    payload: UpdateProductBadgePayload
  ) => Promise<ProductBadge | null>;
  toggleBadgeActive: (id: string) => Promise<boolean>;
  deleteBadge: (id: string) => Promise<boolean>;
}

export const useProductBadgesStore = create<ProductBadgesState>((set, get) => ({
  badges: [],
  isLoading: false,
  error: null,

  fetchBadges: async (force = false) => {
    if (!force && get().badges.length > 0) return;

    set({ isLoading: true, error: null });
    try {
      const items = await productBadgesService.fetchBadges();
      set({ badges: items, isLoading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al cargar etiquetas';
      set({ error: message, isLoading: false });
    }
  },

  createBadge: async (payload) => {
    try {
      const created = await productBadgesService.createBadge(payload);
      set((state) => ({
        badges: [...state.badges, created].sort(
          (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
        ),
      }));
      toast.success('Etiqueta creada', `"${created.name}" ya está disponible.`);
      return created;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo crear la etiqueta.';
      toast.error('Error al crear etiqueta', message);
      return null;
    }
  },

  updateBadge: async (id, payload) => {
    try {
      const updated = await productBadgesService.updateBadge(id, payload);
      set((state) => ({
        badges: state.badges
          .map((b) => (b.id === id ? updated : b))
          .sort(
            (a, b) =>
              a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
          ),
      }));
      toast.success('Etiqueta actualizada', `"${updated.name}" fue guardada.`);
      return updated;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar la etiqueta.';
      toast.error('Error al actualizar', message);
      return null;
    }
  },

  toggleBadgeActive: async (id) => {
    const target = get().badges.find((b) => b.id === id);
    if (!target) return false;
    const updated = await get().updateBadge(id, { isActive: !target.isActive });
    return Boolean(updated);
  },

  deleteBadge: async (id) => {
    try {
      await productBadgesService.deleteBadge(id);
      set((state) => ({
        badges: state.badges.filter((b) => b.id !== id),
      }));
      toast.success('Etiqueta eliminada', 'La etiqueta fue eliminada.');
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar la etiqueta.';
      toast.error('Error al eliminar', message);
      return false;
    }
  },
}));
