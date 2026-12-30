import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Percent,
  Package,
  SlidersHorizontal,
  RotateCcw,
  Loader2,
  Tag,
} from 'lucide-react';
import { formatCurrency, formatGuarani } from '@/utils/formatters';
import { Pagination } from '@/componentes/Pagination';
import { FilterSelect, FilterSelectOption } from '@/componentes/FilterSelect';
import {
  ProfitabilityMarginLevel,
  ProfitabilitySortBy,
  ProfitabilityStockStatus,
} from '@/features/products/services/products.service';
import { useProfitabilityReport } from '@/features/dashboard/hooks/useProfitabilityReport';

export interface ProfitabilityReportTableProps {
  className?: string;
}

const PAGE_SIZE_OPTIONS = [15, 30, 50, 100];

const formatThousandsInput = (raw: string): string => {
  if (!raw) return '';
  const isNegative = raw.startsWith('-');
  const digits = raw.replace(/\D/g, '');
  if (!digits) return isNegative ? '-' : '';
  const formatted = formatGuarani(Number(digits));
  return isNegative ? `-${formatted}` : formatted;
};

const sanitizeNumericInput = (input: string, allowNegative = false): string => {
  const trimmed = input.trim();
  const isNegative = allowNegative && trimmed.startsWith('-');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return isNegative ? '-' : '';
  return isNegative ? `-${digits}` : digits;
};

const STOCK_OPTIONS: FilterSelectOption[] = [
  {
    value: 'in_stock',
    label: 'Con stock disponible',
    dotClassName: 'bg-emerald-500',
  },
  {
    value: 'low_stock',
    label: 'Stock bajo',
    dotClassName: 'bg-amber-500',
  },
  {
    value: 'out_of_stock',
    label: 'Sin stock (0 un.)',
    dotClassName: 'bg-rose-500',
  },
];

const MARGIN_OPTIONS: FilterSelectOption[] = [
  {
    value: 'high',
    label: 'Margen alto (≥ 45%)',
    dotClassName: 'bg-emerald-500',
  },
  {
    value: 'medium',
    label: 'Margen medio (25% - 44%)',
    dotClassName: 'bg-amber-500',
  },
  {
    value: 'low',
    label: 'Margen bajo (< 25%)',
    dotClassName: 'bg-stone-400',
  },
];

export const ProfitabilityReportTable: React.FC<ProfitabilityReportTableProps> = ({
  className = '',
}) => {
  const navigate = useNavigate();
  const [showAdvancedRanges, setShowAdvancedRanges] = useState(false);

  const {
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
    refetch,
  } = useProfitabilityReport();

  const brandOptions = useMemo<FilterSelectOption[]>(
    () =>
      brands.map((brandName) => ({
        value: brandName,
        label: brandName,
      })),
    [brands],
  );

  const renderSortIcon = (field: ProfitabilitySortBy) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="w-3 h-3 text-stone-400" />;
    }
    return sortOrder === 'ASC' ? (
      <ArrowUp className="w-3 h-3 text-maribel-700" />
    ) : (
      <ArrowDown className="w-3 h-3 text-maribel-700" />
    );
  };

  return (
    <div
      className={`bg-white rounded-3xl border border-stone-200/80 shadow-xs ${className}`}
    >
      {/* Header */}
      <div className="p-6 border-b border-stone-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100">
              <TrendingUp className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">
                Reporte de Rentabilidad y Márgenes por Producto
              </h3>
              <p className="text-xs text-stone-500">
                Productos filtrados y ordenados desde el servidor frente al costo promedio ponderado
              </p>
            </div>
          </div>

          {/* Buscador */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar por perfume, marca o código..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-maribel-600/20 focus:border-maribel-600 text-stone-800 transition-colors"
            />
          </div>
        </div>

        {/* Barra de Filtros por Columnas */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Marca */}
          <FilterSelect
            value={filters.brand}
            onChange={(val) => updateFilter('brand', val)}
            options={brandOptions}
            placeholder="Todas las marcas"
            searchPlaceholder="Buscar marca..."
            icon={<Tag className="w-3 h-3" />}
            ariaLabel="Filtrar por marca"
            className="min-w-[190px]"
          />

          {/* Estado de Stock */}
          <FilterSelect
            value={filters.stockStatus}
            onChange={(val) =>
              updateFilter('stockStatus', val as '' | ProfitabilityStockStatus)
            }
            options={STOCK_OPTIONS}
            placeholder="Todo el stock"
            icon={<Package className="w-3 h-3" />}
            searchable={false}
            ariaLabel="Filtrar por estado de stock"
            className="min-w-[185px]"
          />

          {/* Nivel de Margen */}
          <FilterSelect
            value={filters.marginLevel}
            onChange={(val) =>
              updateFilter('marginLevel', val as '' | ProfitabilityMarginLevel)
            }
            options={MARGIN_OPTIONS}
            placeholder="Todos los márgenes"
            icon={<Percent className="w-3 h-3" />}
            searchable={false}
            ariaLabel="Filtrar por nivel de margen"
            className="min-w-[200px]"
          />

          {/* Toggle de Rangos Numéricos */}
          <button
            type="button"
            onClick={() => setShowAdvancedRanges((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
              showAdvancedRanges || activeAdvancedFiltersCount > 0
                ? 'bg-maribel-50 border-maribel-200 text-maribel-800'
                : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Rangos</span>
            {activeAdvancedFiltersCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-maribel-700 text-white">
                {activeAdvancedFiltersCount}
              </span>
            )}
          </button>

          {/* Botón Limpiar Filtros */}
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar ({activeFiltersCount})</span>
            </button>
          )}
        </div>

        {/* Panel desplegable de Rangos Numéricos */}
        {showAdvancedRanges && (
          <div className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Costo Promedio (PPP) */}
            <div className="bg-stone-50/80 border border-stone-200/70 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide block">
                Costo Promedio (Gs.)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Mín."
                  value={formatThousandsInput(filters.minCost)}
                  onChange={(e) =>
                    updateFilter('minCost', sanitizeNumericInput(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Máx."
                  value={formatThousandsInput(filters.maxCost)}
                  onChange={(e) =>
                    updateFilter('maxCost', sanitizeNumericInput(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
              </div>
            </div>

            {/* Precio Venta */}
            <div className="bg-stone-50/80 border border-stone-200/70 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide block">
                Precio Venta (Gs.)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Mín."
                  value={formatThousandsInput(filters.minPrice)}
                  onChange={(e) =>
                    updateFilter('minPrice', sanitizeNumericInput(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Máx."
                  value={formatThousandsInput(filters.maxPrice)}
                  onChange={(e) =>
                    updateFilter('maxPrice', sanitizeNumericInput(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
              </div>
            </div>

            {/* Ganancia Neta */}
            <div className="bg-stone-50/80 border border-stone-200/70 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide block">
                Ganancia Neta (Gs.)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Mín."
                  value={formatThousandsInput(filters.minProfit)}
                  onChange={(e) =>
                    updateFilter(
                      'minProfit',
                      sanitizeNumericInput(e.target.value, true),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Máx."
                  value={formatThousandsInput(filters.maxProfit)}
                  onChange={(e) =>
                    updateFilter(
                      'maxProfit',
                      sanitizeNumericInput(e.target.value, true),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
              </div>
            </div>

            {/* Margen (%) */}
            <div className="bg-stone-50/80 border border-stone-200/70 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide block">
                Margen (%)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Mín. %"
                  value={filters.minMargin}
                  onChange={(e) =>
                    updateFilter(
                      'minMargin',
                      sanitizeNumericInput(e.target.value, true),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Máx. %"
                  value={filters.maxMargin}
                  onChange={(e) =>
                    updateFilter(
                      'maxMargin',
                      sanitizeNumericInput(e.target.value, true),
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-maribel-600 focus:ring-2 focus:ring-maribel-600/15 text-stone-800 font-mono transition-all"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabla de Márgenes */}
      <div className="relative">
        {isLoading && items.length > 0 && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-stone-200 shadow-xs text-xs font-medium text-stone-700">
              <Loader2 className="w-4 h-4 animate-spin text-maribel-700" />
              <span>Actualizando reporte...</span>
            </div>
          </div>
        )}

        {error ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-xs text-rose-600 font-medium">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center px-3.5 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        ) : isLoading && items.length === 0 ? (
          <div className="p-12 flex items-center justify-center gap-2 text-xs text-stone-500">
            <Loader2 className="w-4 h-4 animate-spin text-maribel-700" />
            <span>Cargando reporte de rentabilidad...</span>
          </div>
        ) : items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider text-[11px] border-b border-stone-200">
                <tr>
                  <th
                    className="px-6 py-3.5 cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Producto &amp; Marca</span>
                      {renderSortIcon('name')}
                    </div>
                  </th>
                  <th
                    className="px-4 py-3.5 text-center cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('stock')}
                  >
                    <div className="flex items-center justify-center space-x-1">
                      <span>Stock</span>
                      {renderSortIcon('stock')}
                    </div>
                  </th>
                  <th
                    className="px-4 py-3.5 text-right cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('costPrice')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Costo Promedio (PPP)</span>
                      {renderSortIcon('costPrice')}
                    </div>
                  </th>
                  <th
                    className="px-4 py-3.5 text-right cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Precio Venta</span>
                      {renderSortIcon('price')}
                    </div>
                  </th>
                  <th
                    className="px-4 py-3.5 text-right cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('profit')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Ganancia Neta</span>
                      {renderSortIcon('profit')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-3.5 text-center cursor-pointer hover:text-stone-800 transition-colors"
                    onClick={() => handleSort('marginPercent')}
                  >
                    <div className="flex items-center justify-center space-x-1">
                      <span>Margen (%)</span>
                      {renderSortIcon('marginPercent')}
                    </div>
                  </th>
                  <th className="px-6 py-3.5 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((product) => {
                  const margin = product.marginPercent ?? 0;
                  const isHighMargin = margin >= 45;
                  const isMediumMargin = margin >= 25 && margin < 45;

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-stone-50/70 transition-colors group cursor-pointer"
                      onClick={() => navigate(`/products/${product.id}`)}
                    >
                      {/* Producto */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-stone-900 group-hover:text-maribel-700 transition-colors text-sm">
                          {product.name}
                        </div>
                        <div className="text-[11px] text-stone-400 flex items-center space-x-2 mt-0.5">
                          <span className="font-medium text-stone-600">{product.brand}</span>
                          {product.size && (
                            <>
                              <span>•</span>
                              <span>{product.size}</span>
                            </>
                          )}
                          <span>•</span>
                          <span className="font-mono">{product.barcode}</span>
                        </div>
                      </td>

                      {/* Stock */}
                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-800">
                          <Package className="w-3 h-3 mr-1 text-stone-400" />
                          {product.stock} un.
                        </span>
                      </td>

                      {/* Costo Promedio */}
                      <td className="px-4 py-4 text-right font-mono text-stone-700 text-xs">
                        {formatCurrency(product.costPrice)}
                      </td>

                      {/* Precio Venta */}
                      <td className="px-4 py-4 text-right font-mono font-bold text-stone-900 text-xs">
                        {formatCurrency(product.price)}
                      </td>

                      {/* Ganancia */}
                      <td className="px-4 py-4 text-right font-mono font-bold text-emerald-700 text-xs">
                        +{formatCurrency(product.profit)}
                      </td>

                      {/* Margen */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                            isHighMargin
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isMediumMargin
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-stone-100 text-stone-700 border border-stone-200'
                          }`}
                        >
                          <Percent className="w-3 h-3 mr-0.5" />
                          {margin}%
                        </span>
                      </td>

                      {/* Botón Ver Detalle */}
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/products/${product.id}`);
                          }}
                          className="inline-flex items-center px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-400 hover:bg-stone-50 transition-colors text-xs font-medium"
                        >
                          <span>Ver Compras</span>
                          <ExternalLink className="w-3 h-3 ml-1.5 text-stone-400" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-2">
            <p className="text-xs text-stone-500">
              No se encontraron productos coincidentes con los filtros aplicados.
            </p>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpiar filtros</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Paginador Genérico */}
      <Pagination
        currentPage={page}
        totalItems={totalItems}
        pageSize={limit}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        className="rounded-b-3xl"
      />
    </div>
  );
};
