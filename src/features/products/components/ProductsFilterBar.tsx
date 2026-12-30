import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { AppInput, Button, DatePickerInput } from '@/components/ui';
import { CategorySelect } from '@/componentes';
import { useTranslation } from '@/locale';
import { ProductTab } from '../hooks/useProductsList';

export interface ProductsFilterBarProps {
  activeTab: ProductTab;
  searchQuery: string;
  selectedCategory?: string;
  filterLowStock: boolean;
  lowStockCount: number;
  receptionDateFrom?: string;
  receptionDateTo?: string;
  onSearchChange: (query: string) => void;
  onCategoryChange?: (category: string) => void;
  onReceptionDateFromChange?: (date: string) => void;
  onReceptionDateToChange?: (date: string) => void;
  onClearDateFilters?: () => void;
  onToggleLowStock: () => void;
}

export const ProductsFilterBar: React.FC<ProductsFilterBarProps> = ({
  activeTab,
  searchQuery,
  selectedCategory = 'Todos',
  filterLowStock,
  lowStockCount,
  receptionDateFrom = '',
  receptionDateTo = '',
  onSearchChange,
  onCategoryChange,
  onReceptionDateFromChange,
  onReceptionDateToChange,
  onClearDateFilters,
  onToggleLowStock,
}) => {
  const { t } = useTranslation(['inventory', 'translation']);
  const hasDateFilter = Boolean(receptionDateFrom || receptionDateTo);

  return (
    <div className="p-4 border-b border-stone-100 space-y-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <AppInput
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                activeTab === 'stock'
                  ? t('filters.searchStockPlaceholder')
                  : t('filters.searchEntriesPlaceholder')
              }
              leftIcon={<Search className="w-4 h-4" />}
              className="text-xs"
            />
          </div>

          {activeTab === 'stock' && onCategoryChange && (
            <div className="w-full sm:w-60 shrink-0">
              <CategorySelect
                value={selectedCategory}
                onChange={onCategoryChange}
                includeAllOption
                allOptionLabel="Todas las categorías"
                placeholder="Filtrar por categoría"
                size="sm"
              />
            </div>
          )}
        </div>

        {activeTab === 'stock' && (
          <div className="flex items-center space-x-2 shrink-0">
            <Button
              type="button"
              variant={filterLowStock ? 'outline' : 'secondary'}
              size="sm"
              leftIcon={<Filter className="w-3.5 h-3.5" />}
              onClick={onToggleLowStock}
              className={
                filterLowStock
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }
            >
              {t('filters.onlyLowStock', { count: lowStockCount })}
            </Button>
          </div>
        )}
      </div>

      {/* Filtro por rango de Fecha de Recepción (Backend) */}
      {activeTab === 'stock' &&
        onReceptionDateFromChange &&
        onReceptionDateToChange && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
              Fecha de recepción:
            </span>
            <div className="w-52">
              <DatePickerInput
                value={receptionDateFrom}
                onChange={onReceptionDateFromChange}
                placeholder="Desde (DD/MM/AAAA)"
                allowClear
              />
            </div>
            <div className="w-52">
              <DatePickerInput
                value={receptionDateTo}
                onChange={onReceptionDateToChange}
                placeholder="Hasta (DD/MM/AAAA)"
                allowClear
              />
            </div>
            {hasDateFilter && onClearDateFilters && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                leftIcon={<X className="w-3.5 h-3.5" />}
                onClick={onClearDateFilters}
                className="text-stone-500 hover:text-maribel-700"
              >
                Limpiar fechas
              </Button>
            )}
          </div>
        )}
    </div>
  );
};
