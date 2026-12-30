import { create } from 'zustand';
import axios from 'axios';
import type {
  User,
  CreateUserData,
  UpdateUserData,
  UserFilterParams,
} from '@/features/users/types/user.types';
import { usersService } from '@/features/users/services/users.service';
import { toast } from '@/store/useToastStore';
import { t } from '@/locale';

export interface UsersState {
  users: User[];
  isLoading: boolean;
  isSubmitting: boolean;
  filterParams: UserFilterParams;
  setFilterParams: (params: Partial<UserFilterParams>) => void;
  fetchUsers: () => Promise<void>;
  createUser: (data: CreateUserData) => Promise<boolean>;
  updateUser: (id: string, data: UpdateUserData) => Promise<boolean>;
  toggleStatus: (id: string) => Promise<boolean>;
  resetPassword: (id: string, newPassword: string) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;
}

export const useUsersStore = create<UsersState>((set, get) => ({
  users: [],
  isLoading: false,
  isSubmitting: false,
  filterParams: {
    search: '',
    role: undefined,
    isActive: undefined,
  },

  setFilterParams: (params) => {
    set((state) => ({
      filterParams: { ...state.filterParams, ...params },
    }));
    get().fetchUsers();
  },

  fetchUsers: async () => {
    set({ isLoading: true });
    try {
      const users = await usersService.getUsers(get().filterParams);
      set({ users });
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.fetchErrorFallback');
      toast.error(t('users.toasts.fetchErrorTitle'), message);
    } finally {
      set({ isLoading: false });
    }
  },

  createUser: async (data: CreateUserData) => {
    set({ isSubmitting: true });
    try {
      await usersService.createUser(data);
      toast.success(
        t('users.toasts.createSuccessTitle'),
        t('users.toasts.createSuccessMessage', { name: data.fullName }),
      );
      await get().fetchUsers();
      return true;
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.createErrorFallback');
      toast.error(t('users.toasts.createErrorTitle'), message);
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  updateUser: async (id: string, data: UpdateUserData) => {
    set({ isSubmitting: true });
    try {
      await usersService.updateUser(id, data);
      toast.success(
        t('users.toasts.updateSuccessTitle'),
        t('users.toasts.updateSuccessMessage'),
      );
      await get().fetchUsers();
      return true;
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.updateErrorFallback');
      toast.error(t('users.toasts.updateErrorTitle'), message);
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  toggleStatus: async (id: string) => {
    try {
      const updated = await usersService.toggleUserStatus(id);
      toast.success(
        t('users.toasts.statusUpdatedTitle'),
        updated.isActive
          ? t('users.toasts.statusActivatedMessage', { name: updated.fullName })
          : t('users.toasts.statusSuspendedMessage', { name: updated.fullName }),
      );
      await get().fetchUsers();
      return true;
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.statusErrorFallback');
      toast.error(t('users.toasts.statusErrorTitle'), message);
      return false;
    }
  },

  resetPassword: async (id: string, newPassword: string) => {
    set({ isSubmitting: true });
    try {
      await usersService.resetPassword(id, newPassword);
      toast.success(
        t('users.toasts.resetSuccessTitle'),
        t('users.toasts.resetSuccessMessage'),
      );
      return true;
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.resetErrorFallback');
      toast.error(t('users.toasts.resetErrorTitle'), message);
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  deleteUser: async (id: string) => {
    try {
      await usersService.deleteUser(id);
      toast.success(
        t('users.toasts.deleteSuccessTitle'),
        t('users.toasts.deleteSuccessMessage'),
      );
      await get().fetchUsers();
      return true;
    } catch (error) {
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : t('users.toasts.deleteErrorFallback');
      toast.error(t('users.toasts.deleteErrorTitle'), message);
      return false;
    }
  },
}));
