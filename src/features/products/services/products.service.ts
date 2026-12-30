import { httpClient } from '@/lib/httpClient';
import {
  BulkImportProductItem,
  BulkImportSummary,
  Product,
  ProductFormData,
} from '../types/product.types';
import { StockEntry } from '../types/stockEntry.types';

export interface ProductsResponseData {
  items: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export type ProfitabilitySortBy =
  | 'marginPercent'
  | 'profit'
  | 'price'
  | 'costPrice'
  | 'stock'
  | 'name';

export type ProfitabilitySortOrder = 'ASC' | 'DESC';
export type ProfitabilityStockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type ProfitabilityMarginLevel = 'high' | 'medium' | 'low';

export interface ProfitabilityReportItem {
  id: string;
  barcode: string;
  name: string;
  size: string;
  brand: string;
  category: string;
  stock: number;
  costPrice: number;
  price: number;
  profit: number;
  marginPercent: number;
  totalInventoryCost: number;
  totalInventorySale: number;
  projectedProfit: number;
}

export interface ProfitabilityReportParams {
  search?: string;
  brand?: string;
  stockStatus?: ProfitabilityStockStatus;
  lowStockThreshold?: number;
  marginLevel?: ProfitabilityMarginLevel;
  minCost?: number;
  maxCost?: number;
  minPrice?: number;
  maxPrice?: number;
  minProfit?: number;
  maxProfit?: number;
  minMargin?: number;
  maxMargin?: number;
  sortBy?: ProfitabilitySortBy;
  sortOrder?: ProfitabilitySortOrder;
  page?: number;
  limit?: number;
}

export interface ProfitabilityReportResponse {
  items: ProfitabilityReportItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BrandOption {
  id: string;
  name: string;
}

function normalizeToIsoDate(dateStr?: string): string | undefined {
  if (!dateStr) return undefined;
  const trimmed = dateStr.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      const year = parts[2];
      return `${year}-${month}-${day}`;
    }
  }
  return trimmed;
}

export const productsService = {
  fetchProducts: async (params?: {
    search?: string;
    brand?: string;
    category?: string;
    isActive?: boolean;
    receptionDateFrom?: string;
    receptionDateTo?: string;
    page?: number;
    limit?: number;
  }): Promise<Product[]> => {
    const queryParams: Record<string, string | number | boolean> = {
      limit: params?.limit ?? 500,
    };

    if (params?.search) queryParams.search = params.search;
    if (params?.brand) queryParams.brand = params.brand;
    if (params?.category) queryParams.category = params.category;
    if (params?.isActive !== undefined) queryParams.isActive = params.isActive;
    if (params?.page) queryParams.page = params.page;

    const fromIso = normalizeToIsoDate(params?.receptionDateFrom);
    if (fromIso) queryParams.receptionDateFrom = fromIso;

    const toIso = normalizeToIsoDate(params?.receptionDateTo);
    if (toIso) queryParams.receptionDateTo = toIso;

    const response = await httpClient.get('/products', {
      params: queryParams,
    });

    const data: ProductsResponseData = response.data.data;
    return data.items || [];
  },

  fetchStockEntries: async (): Promise<StockEntry[]> => {
    const response = await httpClient.get('/products/stock-entries');
    return response.data.data || [];
  },

  bulkImport: async (
    items: BulkImportProductItem[],
  ): Promise<BulkImportSummary> => {
    const response = await httpClient.post('/products/bulk-import', { items });
    return response.data.data.summary;
  },

  createProduct: async (productData: ProductFormData): Promise<Product> => {
    const payload = {
      barcode: productData.barcode,
      name: productData.name,
      brandName: productData.brand,
      size: productData.size,
      categoryName: productData.category,
      categoryId: productData.categoryId,
      costPrice: productData.costPrice,
      sellingPrice: productData.price,
      initialStock: productData.totalIn ?? 0,
      receptionDate: normalizeToIsoDate(productData.receptionDate),
      imageId: productData.imageId || undefined,
    };

    const response = await httpClient.post('/products', payload);
    return response.data.data;
  },

  addStockEntry: async (
    productId: string,
    entryData: {
      quantity: number;
      unitCost?: number;
      batchNumber?: string;
      notes?: string;
      entryDate?: string;
    },
  ) => {
    const payload = {
      quantity: entryData.quantity,
      unitCost: entryData.unitCost,
      batchNumber: entryData.batchNumber,
      notes: entryData.notes,
      entryDate: normalizeToIsoDate(entryData.entryDate),
    };

    const response = await httpClient.post(
      `/products/${productId}/stock-entry`,
      payload,
    );
    return response.data.data;
  },

  updateProduct: async (
    id: string,
    updates: {
      isWebVisible?: boolean;
      webBadge?: string;
      webPrice?: number;
      categoryId?: string;
      categoryName?: string;
      imageId?: string;
      imageUrl?: string;
      images?: string[];
      descriptionTitle?: string;
      description?: string;
      name?: string;
      price?: number;
      costPrice?: number;
    }
  ): Promise<Product> => {
    const response = await httpClient.patch(`/products/${id}`, updates);
    return response.data.data;
  },

  fetchProductStockEntries: async (productId: string): Promise<StockEntry[]> => {
    const response = await httpClient.get(`/products/${productId}/stock-entries`);
    return response.data.data || [];
  },

  fetchBrands: async (): Promise<BrandOption[]> => {
    const response = await httpClient.get('/products/brands');
    return response.data.data || [];
  },

  fetchProfitabilityReport: async (
    params?: ProfitabilityReportParams,
  ): Promise<ProfitabilityReportResponse> => {
    const cleanParams: Record<string, string | number> = {};
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          cleanParams[key] = value;
        }
      });
    }

    const response = await httpClient.get('/products/reports/profitability', {
      params: cleanParams,
    });
    const data: ProfitabilityReportResponse = response.data.data;
    return {
      items: data?.items || [],
      meta: data?.meta || {
        total: 0,
        page: params?.page ?? 1,
        limit: params?.limit ?? 15,
        totalPages: 1,
      },
    };
  },
};
