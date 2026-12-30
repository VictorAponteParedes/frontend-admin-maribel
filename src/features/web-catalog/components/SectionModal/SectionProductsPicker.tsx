import React, { useMemo, useState } from 'react';
import { Search, Check, Percent, Tag, Package } from 'lucide-react';
import { CategorySelect } from '@/componentes';
import { useTranslation } from '@/locale';
import {
  WebProduct,
  WebSectionFilterMode,
} from '../../types/webCatalog.types';

interface SectionProductsPickerProps {
  filterMode: WebSectionFilterMode;
  products: WebProduct[];
  selectedProductIds: string[];
  onToggleProduct: (productId: string) => void;
  categoryName: string;
  onCategoryChange: (category: string) => void;
}

export const SectionProductsPicker: React.FC<SectionProductsPickerProps> = ({
  filterMode,
  products,
  selectedProductIds,
  onToggleProduct,
  categoryName,
  onCategoryChange,
}) => {
  const { t } = useTranslation('webCatalog');
  const [search, setSearch] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
    );
  }, [products, search]);

  const categoryMatchesCount = useMemo(() => {
    if (!categoryName) return 0;
    return products.filter(
      (p) =>
        p.isWebVisible &&
        p.webCategory.toLowerCase() === categoryName.toLowerCase()
    ).length;
  }, [products, categoryName]);

  const discountedProducts = useMemo(
    () =>
      products.filter(
        (p) => p.isWebVisible && p.webPrice && p.webPrice < p.sellingPrice
      ),
    [products]
  );

  if (filterMode === 'CATEGORY') {
    return (
      <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/80 space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-maribel-700" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">
            {t('sectionModal.picker.categoryTitle')}
          </h4>
        </div>

        <CategorySelect
          label={t('sectionModal.picker.categorySelectLabel')}
          value={categoryName}
          onChange={onCategoryChange}
          placeholder={t('sectionModal.picker.categoryPlaceholder')}
          size="md"
        />

        <div className="p-3.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-600">
          {categoryName
            ? t('sectionModal.picker.categorySummary', {
                count: categoryMatchesCount,
                category: categoryName,
              })
            : t('sectionModal.picker.categoryEmptyHint')}
        </div>
      </div>
    );
  }

  if (filterMode === 'DISCOUNT') {
    return (
      <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-3">
        <div className="flex items-center gap-2">
          <Percent className="w-4 h-4 text-amber-700" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
            {t('sectionModal.picker.discountTitle')}
          </h4>
        </div>
        <p className="text-xs text-amber-900/80 leading-relaxed">
          {t('sectionModal.picker.discountDesc')}
        </p>

        <div className="p-3 rounded-xl bg-white border border-amber-200/80 text-xs text-stone-700">
          {t('sectionModal.picker.discountCount', { count: discountedProducts.length })}
        </div>

        {discountedProducts.length > 0 && (
          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
            {discountedProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-stone-200/80"
              >
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-9 h-9 rounded-lg object-cover border border-stone-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-stone-900 truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Gs. {new Intl.NumberFormat('es-PY').format(p.webPrice || 0)}{' '}
                    <span className="line-through text-stone-400">
                      Gs. {new Intl.NumberFormat('es-PY').format(p.sellingPrice)}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // MANUAL
  return (
    <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/80 flex flex-col h-full space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-maribel-700" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">
            {t('sectionModal.picker.manualTitle')}
          </h4>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-maribel-100 text-maribel-800">
          {t('sectionModal.picker.selectedCount', { count: selectedProductIds.length })}
        </span>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('sectionModal.picker.searchPlaceholder')}
          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-maribel-600/20 focus:border-maribel-700"
        />
      </div>

      <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
        {filteredProducts.map((prod) => {
          const isSelected = selectedProductIds.includes(prod.id);
          return (
            <button
              key={prod.id}
              type="button"
              onClick={() => onToggleProduct(prod.id)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-maribel-700 bg-rose-50/70'
                  : 'border-stone-200/80 bg-white hover:bg-stone-50'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                  isSelected
                    ? 'bg-maribel-700 border-maribel-700 text-white'
                    : 'border-stone-300 bg-white'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              </div>

              <img
                src={prod.imageUrl}
                alt={prod.name}
                className="w-10 h-10 rounded-lg object-cover border border-stone-200 shrink-0"
              />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-stone-900 truncate">
                  {prod.name}
                </p>
                <p className="text-[11px] text-stone-500 truncate">
                  {prod.brand} · Gs.{' '}
                  {new Intl.NumberFormat('es-PY').format(
                    prod.webPrice || prod.sellingPrice
                  )}
                  {!prod.isWebVisible && (
                    <span className="ml-1.5 text-amber-700 font-semibold">
                      {t('sectionModal.picker.hiddenOnWebTag')}
                    </span>
                  )}
                </p>
              </div>
            </button>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="py-8 text-center text-xs text-stone-400">
            {t('sectionModal.picker.emptySearch')}
          </div>
        )}
      </div>
    </div>
  );
};
