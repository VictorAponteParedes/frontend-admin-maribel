import { create } from 'zustand';
import { Customer, CustomerFormData } from '@/features/customers/types/customer.types';
import { customersService, CustomerQueryParams } from '@/features/customers/services/customers.service';

export interface CustomerState {
  customers: Customer[];
  totalItems: number;
  isLoading: boolean;
  fetchCustomers: (params?: CustomerQueryParams) => Promise<void>;
  addCustomer: (data: CustomerFormData) => Promise<Customer>;
  getByCode: (code: number) => Customer | undefined;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  totalItems: 0,
  isLoading: false,

  fetchCustomers: async (params?: CustomerQueryParams) => {
    set({ isLoading: true });
    try {
      const data = await customersService.fetchCustomers(params);
      set({
        customers: data.items || [],
        totalItems: data.meta?.total ?? (data.items ? data.items.length : 0),
      });
    } catch {
      // Si el backend no responde, mantiene el estado actual
    } finally {
      set({ isLoading: false });
    }
  },

  addCustomer: async (data: CustomerFormData) => {
    const created = await customersService.createCustomer(data);
    const refreshed = await customersService.fetchCustomers();
    if (refreshed?.items) {
      set({ customers: refreshed.items, totalItems: refreshed.meta.total });
      const found = refreshed.items.find((c) => c.id === created.id);
      if (found) return found;
    }
    return created;
  },

  getByCode: (code: number) => {
    return get().customers.find((c) => c.code === code);
  },
}));
