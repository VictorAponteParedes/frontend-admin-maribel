import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  productsService,
  ProfitabilityMarginLevel,
  ProfitabilityReportItem,
  ProfitabilityReportParams,
  ProfitabilitySortBy,
  ProfitabilitySortOrder,
  ProfitabilityStockStatus,
} from '@/features/products/services/products.service';
import { useSettingsStore } from '@/features/settings/store/useSettingsStore';

export interface ProfitabilityFiltersState {
  search: string;
  brand: string;
  stockStatus: '' | ProfitabilityStockStatus;
  marginLevel: '' | ProfitabilityMarginLevel;
  minCost: string;
  maxCost: string;
  minPrice: string;
  maxPrice: string;
  minProfit: string;
  maxProfit: string;
  minMargin: string;
  maxMargin: string;
}

const INITIAL_FILTERS: ProfitabilityFiltersState = {
  search: '',
  brand: '',
  stockStatus: '',
  marginLevel: '',
  minCost: '',
  maxCost: '',
  minPrice: '',
  maxPrice: '',
  minProfit: '',
  maxProfit: '',
  minMargin: '',
  maxMargin: '',
};

const parseOptionalNumber = (value: string): number | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : undefined;
};

export const useProfitabilityReport = () => {
  const lowStockThreshold = useSettingsStore(
    (state) => state.settings.lowStockThreshold,
  );

  const [filters, setFilters] = useState<ProfitabilityFiltersState>(INITIAL_FILTERS);
  const [debouncedFilters, setDebouncedFilters] =
    useState<ProfitabilityFiltersState>(INITIAL_FILTERS);

  const [sortBy, setSortBy] = useState<ProfitabilitySortBy>('marginPercent');
  const [sortOrder, setSortOrder] = useState<ProfitabilitySortOrder>('DESC');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(15);

  const [items, setItems] = useState<ProfitabilityReportItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  // Cargar marcas disponibles para el selector de filtro
  useEffect(() => {
    let mounted = true;
    productsService
      .fetchBrands()
      .then((list) => {
        if (!mounted) return;
        const names = list
          .map((b) => b.name)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b));
        setBrands(names);
      })
      .catch(() => {
        // Silencioso: el filtro de marca simplemente quedará sin opciones si falla
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Debounce de filtros (texto y rangos numéricos) y reseteo a página 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters]);

  const queryParams = useMemo<ProfitabilityReportParams>(() => {
    return {
      search: debouncedFilters.search.trim() || undefined,
      brand: debouncedFilters.brand || undefined,
      stockStatus: debouncedFilters.stockStatus || undefined,
      lowStockThreshold:
        debouncedFilters.stockStatus === 'low_stock' ? lowStockThreshold : undefined,
      marginLevel: debouncedFilters.marginLevel || undefined,
      minCost: parseOptionalNumber(debouncedFilters.minCost),
      maxCost: parseOptionalNumber(debouncedFilters.maxCost),
      minPrice: parseOptionalNumber(debouncedFilters.minPrice),
      maxPrice: parseOptionalNumber(debouncedFilters.maxPrice),
      minProfit: parseOptionalNumber(debouncedFilters.minProfit),
      maxProfit: parseOptionalNumber(debouncedFilters.maxProfit),
      minMargin: parseOptionalNumber(debouncedFilters.minMargin),
      maxMargin: parseOptionalNumber(debouncedFilters.maxMargin),
      sortBy,
      sortOrder,
      page,
      limit,
    };
  }, [debouncedFilters, lowStockThreshold, sortBy, sortOrder, page, limit]);

  const fetchReport = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await productsService.fetchProfitabilityReport(queryParams);
      if (currentRequestId !== requestIdRef.current) return;
      setItems(response.items);
      setTotalItems(response.meta.total);
    } catch {
      if (currentRequestId !== requestIdRef.current) return;
      setError('No se pudo cargar el reporte de rentabilidad.');
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [queryParams]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const updateFilter = useCallback(
    <K extends keyof ProfitabilityFiltersState>(
      key: K,
      value: ProfitabilityFiltersState[K],
    ) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setDebouncedFilters(INITIAL_FILTERS);
    setPage(1);
  }, []);

  const handleSort = useCallback(
    (field: ProfitabilitySortBy) => {
      if (sortBy === field) {
        setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
      } else {
        setSortBy(field);
        setSortOrder('DESC');
      }
      setPage(1);
    },
    [sortBy],
  );

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  const activeFiltersCount = useMemo(() => {
    return Object.values(filters).filter((val) => val.trim() !== '').length;
  }, [filters]);

  const activeAdvancedFiltersCount = useMemo(() => {
    const advancedKeys: Array<keyof ProfitabilityFiltersState> = [
      'minCost',
      'maxCost',
      'minPrice',
      'maxPrice',
      'minProfit',
      'maxProfit',
      'minMargin',
      'maxMargin',
    ];
    return advancedKeys.filter((key) => filters[key].trim() !== '').length;
  }, [filters]);

  return {
    items,
    totalItems,
    page,
    limit,
    filters,
    sortBy,
    sortOrder,
    brands,
    isLoading,
    error,
    activeFiltersCount,
    activeAdvancedFiltersCount,
    updateFilter,
    resetFilters,
    handleSort,
    handlePageChange,
    handlePageSizeChange,
    refetch: fetchReport,
  };
};
