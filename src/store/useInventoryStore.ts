import { create } from "zustand";
import {
  BulkImportProductItem,
  BulkImportSummary,
  Product,
  ProductFormData,
} from "@/features/products/types/product.types";
import { productsService } from "@/features/products/services/products.service";

export interface FetchProductsFilterParams {
  search?: string;
  brand?: string;
  category?: string;
  isActive?: boolean;
  receptionDateFrom?: string;
  receptionDateTo?: string;
  page?: number;
  limit?: number;
}

export interface InventoryState {
  products: Product[];
  isLoading: boolean;
  selectedProductForDetail: Product | null;
  fetchProducts: (params?: FetchProductsFilterParams) => Promise<void>;
  bulkImport: (items: BulkImportProductItem[]) => Promise<BulkImportSummary>;
  addProduct: (productData: ProductFormData) => Promise<void>;
  deductStock: (barcode: string, quantity: number) => boolean;
  addIncomingStock: (barcode: string, quantity: number) => boolean;
  recordIncomingStock: (
    barcode: string,
    quantity: number,
    costPrice: number,
    sellingPrice?: number,
    receptionDate?: string,
    brand?: string,
    name?: string,
    size?: string,
    batchNumber?: string,
    imageId?: string,
  ) => Promise<boolean>;
  getByBarcode: (barcode: string) => Product | undefined;
  getById: (id: string) => Product | undefined;
  openProductDetail: (product: Product) => void;
  closeProductDetail: () => void;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  products: [],
  selectedProductForDetail: null,
  isLoading: false,

  openProductDetail: (product: Product) =>
    set({ selectedProductForDetail: product }),
  closeProductDetail: () => set({ selectedProductForDetail: null }),

  fetchProducts: async (params?: FetchProductsFilterParams) => {
    set({ isLoading: true });
    try {
      const items = await productsService.fetchProducts(params);
      set({ products: items || [] });
    } catch {
      // Si el backend no está disponible, mantiene el estado actual
    } finally {
      set({ isLoading: false });
    }
  },

  bulkImport: async (items: BulkImportProductItem[]) => {
    set({ isLoading: true });
    try {
      const summary = await productsService.bulkImport(items);
      try {
        const refreshed = await productsService.fetchProducts();
        set({ products: refreshed || [] });
      } catch {
        // En caso de que falle la recarga
      }
      return summary;
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (productData: ProductFormData) => {
    await productsService.createProduct(productData);
    const refreshed = await productsService.fetchProducts();
    set({ products: refreshed || [] });
  },

  deductStock: (barcode: string, quantity: number): boolean => {
    const { products } = get();
    const product = products.find((p) => p.barcode === barcode);
    if (!product || product.stock < quantity) {
      return false;
    }

    set((state) => ({
      products: state.products.map((item) => {
        if (item.barcode === barcode) {
          const newSold = item.totalSold + quantity;
          const newStock = Math.max(0, item.stock - quantity);
          return {
            ...item,
            totalSold: newSold,
            stock: newStock,
          };
        }
        return item;
      }),
    }));
    return true;
  },

  addIncomingStock: (barcode: string, quantity: number): boolean => {
    const { products } = get();
    const product = products.find((p) => p.barcode === barcode);
    if (!product) {
      return false;
    }

    set((state) => ({
      products: state.products.map((item) => {
        if (item.barcode === barcode) {
          const newIn = item.totalIn + quantity;
          const newStock = item.stock + quantity;
          return {
            ...item,
            totalIn: newIn,
            stock: newStock,
          };
        }
        return item;
      }),
    }));
    return true;
  },

  recordIncomingStock: async (
    barcode: string,
    quantity: number,
    costPrice: number,
    _sellingPrice?: number,
    receptionDate?: string,
    _brand?: string,
    _name?: string,
    _size?: string,
    batchNumber?: string,
    imageId?: string,
  ): Promise<boolean> => {
    const { products } = get();
    const product = products.find((p) => p.barcode === barcode);
    if (!product) return false;

    try {
      await productsService.addStockEntry(product.id, {
        quantity,
        unitCost: costPrice,
        batchNumber,
        entryDate: receptionDate,
      });

      if (imageId && imageId !== product.imageId) {
        await productsService.updateProduct(product.id, { imageId });
      }

      const refreshed = await productsService.fetchProducts();
      set({ products: refreshed || [] });
      return true;
    } catch {
      return false;
    }
  },

  getByBarcode: (barcode: string): Product | undefined => {
    const clean = barcode.trim().toLowerCase();
    return get().products.find(
      (p) =>
        p.barcode.trim().toLowerCase() === clean ||
        p.id.trim().toLowerCase() === clean
    );
  },

  getById: (id: string): Product | undefined => {
    const clean = id.trim().toLowerCase();
    return get().products.find((p) => p.id.trim().toLowerCase() === clean);
  },
}));
