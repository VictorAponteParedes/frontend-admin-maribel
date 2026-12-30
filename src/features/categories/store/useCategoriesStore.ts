import { create } from 'zustand';
import { Category, CreateCategoryInput, UpdateCategoryInput } from '../types/category.types';
import { categoriesService } from '../services/categories.service';
import { toast } from '@/store/useToastStore';
import { t } from '@/locale';

interface CategoriesState {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  addCategory: (input: CreateCategoryInput) => Promise<Category | null>;
  updateCategory: (id: string, input: UpdateCategoryInput) => Promise<boolean>;
  toggleActive: (id: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}

export const useCategoriesStore = create<CategoriesState>((set, get) => ({
  categories: [],
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await categoriesService.fetchCategories();
      set({ categories: items || [] });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('categories.toasts.fetchErrorFallback');
      set({ error: message });
      toast.error(t('categories.toasts.fetchErrorTitle'), message);
    } finally {
      set({ isLoading: false });
    }
  },

  addCategory: async (input: CreateCategoryInput) => {
    set({ isLoading: true, error: null });
    try {
      const created = await categoriesService.createCategory(input);
      // Recargar lista para asegurar sincronización y orden
      await get().fetchCategories();
      toast.success(
        t('categories.toasts.createSuccessTitle'),
        t('categories.toasts.createSuccessMessage', { name: created.name })
      );
      return created;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('categories.toasts.createErrorFallback');
      set({ error: message });
      toast.error(t('categories.toasts.createErrorTitle'), message);
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  updateCategory: async (id: string, input: UpdateCategoryInput) => {
    set({ isLoading: true, error: null });
    try {
      await categoriesService.updateCategory(id, input);
      await get().fetchCategories();
      toast.success(
        t('categories.toasts.updateSuccessTitle'),
        t('categories.toasts.updateSuccessMessage')
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('categories.toasts.updateErrorFallback');
      set({ error: message });
      toast.error(t('categories.toasts.updateErrorTitle'), message);
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  toggleActive: async (id: string) => {
    const current = get().categories.find((c) => c.id === id);
    if (!current) return false;

    const newActiveState = !current.isActive;

    // Optimistic update
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? { ...c, isActive: newActiveState } : c
      ),
    }));

    try {
      await categoriesService.updateCategory(id, { isActive: newActiveState });
      toast.success(
        newActiveState
          ? t('categories.toasts.activatedTitle')
          : t('categories.toasts.pausedTitle'),
        newActiveState
          ? t('categories.toasts.toggleMessageActive', { name: current.name })
          : t('categories.toasts.toggleMessageInactive', { name: current.name })
      );
      return true;
    } catch (err: unknown) {
      // Revertir en caso de falla
      set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, isActive: !newActiveState } : c
        ),
      }));
      const message =
        err instanceof Error ? err.message : t('categories.toasts.toggleErrorFallback');
      toast.error(t('categories.toasts.toggleErrorTitle'), message);
      return false;
    }
  },

  deleteCategory: async (id: string) => {
    const target = get().categories.find((c) => c.id === id);
    set({ isLoading: true, error: null });

    try {
      await categoriesService.deleteCategory(id);
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      }));
      toast.success(
        t('categories.toasts.deleteSuccessTitle'),
        target ? t('categories.toasts.deleteSuccessMessage', { name: target.name }) : undefined
      );
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('categories.toasts.deleteErrorFallback');
      set({ error: message });
      toast.error(t('categories.toasts.deleteErrorTitle'), message);
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
}));
