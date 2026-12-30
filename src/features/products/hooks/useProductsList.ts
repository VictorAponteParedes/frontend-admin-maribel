import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useInventoryStore } from "@/store/useInventoryStore";
import { useStockEntryStore } from "@/store/useStockEntryStore";
import { useSettingsStore } from "@/features/settings/store/useSettingsStore";
import { RoutesView } from "@/navigation/routes";
import { productsService } from "../services/products.service";
import { ProductFormData, Product } from "../types/product.types";
import { StockEntry } from "../types/stockEntry.types";

export type ProductTab = "stock" | "entries";

export interface ProductsMetrics {
  totalCatalogCount: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStockThreshold: number;
  outOfStockProducts: Product[];
  lowStockProducts: Product[];
  totalEntriesUnits: number;
}

export const useProductsList = () => {
  const navigate = useNavigate();
  const { products, addProduct, fetchProducts, isLoading } =
    useInventoryStore();
  const { entries, fetchEntries } = useStockEntryStore();
  const lowStockThreshold = useSettingsStore(
    (state) => state.settings.lowStockThreshold ?? 5
  );

  const [activeTab, setActiveTab] = useState<ProductTab>("stock");
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [receptionDateFrom, setReceptionDateFrom] = useState("");
  const [receptionDateTo, setReceptionDateTo] = useState("");
  const [dateFilteredProducts, setDateFilteredProducts] = useState<Product[] | null>(null);
  const [isFilteringByDate, setIsFilteringByDate] = useState(false);

  const hasDateFilter = Boolean(receptionDateFrom || receptionDateTo);

  useEffect(() => {
    fetchProducts();
    fetchEntries();
  }, [fetchProducts, fetchEntries]);

  const loadDateFilteredProducts = useCallback(async () => {
    if (!receptionDateFrom && !receptionDateTo) {
      setDateFilteredProducts(null);
      return;
    }

    setIsFilteringByDate(true);
    try {
      const items = await productsService.fetchProducts({
        receptionDateFrom: receptionDateFrom || undefined,
        receptionDateTo: receptionDateTo || undefined,
      });
      setDateFilteredProducts(items);
    } catch {
      setDateFilteredProducts([]);
    } finally {
      setIsFilteringByDate(false);
    }
  }, [receptionDateFrom, receptionDateTo]);

  useEffect(() => {
    loadDateFilteredProducts();
  }, [loadDateFilteredProducts]);

  const sourceProducts = hasDateFilter ? (dateFilteredProducts ?? []) : products;

  const [productsPage, setProductsPage] = useState<number>(1);
  const [productsPageSize, setProductsPageSize] = useState<number>(10);
  const [entriesPage, setEntriesPage] = useState<number>(1);
  const [entriesPageSize, setEntriesPageSize] = useState<number>(10);

  // Reiniciar a página 1 al filtrar o cambiar búsqueda
  useEffect(() => {
    setProductsPage(1);
    setEntriesPage(1);
  }, [searchQuery, selectedCategory, filterLowStock, receptionDateFrom, receptionDateTo]);

  // Filtrado de productos
  const filteredProducts = useMemo<Product[]>(() => {
    const q = searchQuery.toLowerCase().trim();
    return sourceProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todos" ||
        (product.category &&
          product.category.toLowerCase() === selectedCategory.toLowerCase());

      if (!matchesCategory) return false;

      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.barcode.includes(q);

      if (filterLowStock) {
        return matchesSearch && product.stock <= lowStockThreshold;
      }
      return matchesSearch;
    });
  }, [sourceProducts, searchQuery, selectedCategory, filterLowStock, lowStockThreshold]);

  // Filtrado de ingresos
  const filteredEntries = useMemo<StockEntry[]>(() => {
    const q = searchQuery.toLowerCase().trim();
    return entries.filter((entry) => {
      return (
        !q ||
        entry.name.toLowerCase().includes(q) ||
        entry.brand.toLowerCase().includes(q) ||
        entry.barcode.includes(q) ||
        entry.date.includes(q)
      );
    });
  }, [entries, searchQuery]);

  // Paginación
  const paginatedProducts = useMemo(() => {
    const start = (productsPage - 1) * productsPageSize;
    return filteredProducts.slice(start, start + productsPageSize);
  }, [filteredProducts, productsPage, productsPageSize]);

  const paginatedEntries = useMemo(() => {
    const start = (entriesPage - 1) * entriesPageSize;
    return filteredEntries.slice(start, start + entriesPageSize);
  }, [filteredEntries, entriesPage, entriesPageSize]);

  // Métricas
  const metrics: ProductsMetrics = useMemo(() => {
    const outOfStockProducts = products.filter((p) => p.stock <= 0);
    const lowStockProducts = products.filter((p) => p.stock <= lowStockThreshold);
    const totalStockUnits = products.reduce((acc, p) => acc + p.stock, 0);
    const totalEntriesUnits = entries.reduce((acc, e) => acc + e.quantity, 0);

    return {
      totalCatalogCount: products.length,
      totalStockUnits,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      lowStockThreshold,
      outOfStockProducts,
      lowStockProducts,
      totalEntriesUnits,
    };
  }, [products, entries, lowStockThreshold]);

  const handleCreateProduct = (data: ProductFormData) => {
    addProduct(data);
  };

  const handleProductsPageSizeChange = (newSize: number) => {
    setProductsPageSize(newSize);
    setProductsPage(1);
  };

  const handleEntriesPageSizeChange = (newSize: number) => {
    setEntriesPageSize(newSize);
    setEntriesPage(1);
  };

  const handleNavigateToStockEntry = () => {
    navigate(RoutesView.STOCK_ENTRY);
  };

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filterLowStock,
    setFilterLowStock,
    receptionDateFrom,
    setReceptionDateFrom,
    receptionDateTo,
    setReceptionDateTo,
    isProductModalOpen,
    setIsProductModalOpen,
    isBulkImportModalOpen,
    isLoading: isLoading || isFilteringByDate,
    metrics,
    stockPagination: {
      currentPage: productsPage,
      pageSize: productsPageSize,
      totalItems: filteredProducts.length,
      items: paginatedProducts,
      onPageChange: setProductsPage,
      onPageSizeChange: handleProductsPageSizeChange,
    },
    entriesPagination: {
      currentPage: entriesPage,
      pageSize: entriesPageSize,
      totalItems: filteredEntries.length,
      items: paginatedEntries,
      onPageChange: setEntriesPage,
      onPageSizeChange: handleEntriesPageSizeChange,
    },
    actions: {
      handleCreateProduct,
      handleNavigateToStockEntry,
      toggleFilterLowStock: () => setFilterLowStock((prev) => !prev),
      clearDateFilters: () => {
        setReceptionDateFrom("");
        setReceptionDateTo("");
      },
      openProductModal: () => setIsProductModalOpen(true),
      closeProductModal: () => setIsProductModalOpen(false),
      openBulkImportModal: () => setIsBulkImportModalOpen(true),
      closeBulkImportModal: () => setIsBulkImportModalOpen(false),
      refreshProducts: fetchProducts,
    },
  };
};
