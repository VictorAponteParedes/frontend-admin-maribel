import React, { useMemo } from 'react';
import { Search, Plus, Minus, Trash2, Image as ImageIcon } from 'lucide-react';
import { WebProduct, ComboItemSelection } from '../../types/webCatalog.types';
import { useWebCatalogStore } from '../../store/useWebCatalogStore';
import { resolveImageUrl } from '@/services/files.service';
import { formatGuarani } from '@/utils/formatters';
import { useTranslation } from '@/locale';

interface CreateComboProductSelectorProps {
  products: WebProduct[];
  selectedItems: ComboItemSelection[];
  searchProduct: string;
  onSearchChange: (value: string) => void;
  onAddItem: (productId: string) => void;
  onDecreaseQuantity: (productId: string) => void;
  onRemoveItem: (productId: string) => void;
}

const getProductThumbnail = (prod?: WebProduct): string => {
  if (!prod) return '';
  const firstFromList = Array.isArray(prod.images)
    ? prod.images.find((url) => Boolean(url?.trim()))
    : '';
  const raw = (firstFromList || prod.imageUrl || '').trim();
  return raw ? resolveImageUrl(raw) : '';
};

interface ProductThumbProps {
  src: string;
  alt: string;
}

const ProductThumb: React.FC<ProductThumbProps> = ({ src, alt }) => {
  return (
    <div className="w-11 h-11 rounded-xl overflow-hidden border border-stone-200/90 bg-stone-100 shrink-0 flex items-center justify-center">
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <ImageIcon className="w-4 h-4 text-stone-400" />
      )}
    </div>
  );
};

export const CreateComboProductSelector: React.FC<CreateComboProductSelectorProps> = ({
  products,
  selectedItems,
  searchProduct,
  onSearchChange,
  onAddItem,
  onDecreaseQuantity,
  onRemoveItem,
}) => {
  const { t } = useTranslation('webCatalog');
  const allProducts = useWebCatalogStore((state) => state.products);
  const totalUnits = selectedItems.reduce((acc, i) => acc + i.quantity, 0);

  const productsById = useMemo(() => {
    const map = new Map<string, WebProduct>();
    allProducts.forEach((p) => map.set(p.id, p));
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [allProducts, products]);

  return (
    <div className="border border-stone-200 rounded-2xl p-4 sm:p-6 bg-stone-50/50 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-sm font-bold text-stone-900 block leading-tight">
            {t('comboModal.productSelector.title')}
          </span>
          <span className="text-xs text-stone-500">
            {t('comboModal.productSelector.subtitle')}
          </span>
        </div>
        <span className="text-xs font-bold text-maribel-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 self-start sm:self-auto">
          {t('comboModal.productSelector.totalUnits', { count: totalUnits })}
        </span>
      </div>

      {/* Buscador de perfumes del stock */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchProduct}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('comboModal.productSelector.searchPlaceholder')}
          className="w-full bg-white border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-stone-800 outline-none focus:border-maribel-700 shadow-xs"
        />
      </div>

      {/* Lista desplegable para añadir */}
      <div className="max-h-72 overflow-y-auto space-y-1 pr-1 divide-y divide-stone-100 bg-white border border-stone-200 rounded-xl p-2 sm:p-2.5 shadow-xs">
        {products.map((prod) => {
          const thumbSrc = getProductThumbnail(prod);
          return (
            <div
              key={prod.id}
              className="pt-2.5 first:pt-1 pb-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs px-1.5 sm:px-2 hover:bg-stone-50/80 rounded-lg transition-colors"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                <ProductThumb src={thumbSrc} alt={prod.name} />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-stone-900 block leading-snug line-clamp-2 sm:truncate">
                    {prod.name}
                  </span>
                  <span className="text-[11px] text-stone-500 block truncate mt-0.5">
                    {prod.brand} · {t('comboModal.productSelector.stockLabel')}{' '}
                    <strong className="text-stone-700">
                      {t('comboModal.productSelector.units', { count: prod.stockQuantity })}
                    </strong>
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3 pl-14 sm:pl-0 shrink-0">
                <span className="font-bold text-stone-800 whitespace-nowrap">
                  Gs. {formatGuarani(prod.webPrice || prod.sellingPrice)}
                </span>
                <button
                  type="button"
                  onClick={() => onAddItem(prod.id)}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-maribel-700 hover:text-white text-maribel-700 font-bold rounded-lg transition-colors cursor-pointer text-xs flex items-center gap-1 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('comboModal.productSelector.addButton')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Perfumes ya seleccionados en el combo */}
      {selectedItems.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-stone-200/80">
          <span className="text-xs font-bold text-stone-700 block uppercase tracking-wider">
            {t('comboModal.productSelector.includedTitle')}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedItems.map((item) => {
              const prod = productsById.get(item.productId);
              const thumbSrc = getProductThumbnail(prod);

              return (
                <div
                  key={item.productId}
                  className="bg-white border border-stone-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs shadow-xs"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                    <ProductThumb src={thumbSrc} alt={item.productName} />
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-stone-900 block leading-snug line-clamp-2 sm:truncate">
                        {item.productName}
                      </span>
                      <span className="text-stone-400 text-[11px] block truncate">
                        {item.brand}
                      </span>
                      <span className="text-stone-600 font-semibold text-[11px] mt-0.5 block">
                        Gs. {formatGuarani(item.originalPrice * item.quantity)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 pl-14 sm:pl-0">
                    {/* Control de cantidad */}
                    <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50">
                      <button
                        type="button"
                        onClick={() => onDecreaseQuantity(item.productId)}
                        className="p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
                        title={t('comboModal.productSelector.decreaseTooltip')}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-bold text-xs text-stone-800">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddItem(item.productId)}
                        className="p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
                        title={t('comboModal.productSelector.increaseTooltip')}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title={t('comboModal.productSelector.removeTooltip')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
