import React from 'react';
import { Truck } from 'lucide-react';
import { Button } from '@/components/ui';
import { formatCurrency } from '@/utils/formatters';
import { useTranslation } from '@/locale';

interface SaleFormModalFooterProps {
  cartItemsCount: number;
  totalQuantity: number;
  subtotalAmount: number;
  deliveryFee?: number;
  deliveryCity?: string;
  totalAmount: number;
  hasStockError?: boolean;
  onClose: () => void;
  onSaveSale: (e: React.FormEvent) => void;
  isLoading?: boolean;
}

export const SaleFormModalFooter: React.FC<SaleFormModalFooterProps> = ({
  cartItemsCount,
  totalQuantity,
  subtotalAmount,
  deliveryFee = 0,
  deliveryCity,
  totalAmount,
  hasStockError = false,
  onClose,
  onSaveSale,
  isLoading = false,
}) => {
  const { t } = useTranslation(['sales', 'translation']);

  return (
    <div className="p-5 border-t border-stone-200/80 bg-stone-50/80 shrink-0 space-y-3.5">
      {deliveryFee > 0 && (
        <div className="space-y-1.5 pb-2.5 border-b border-stone-200/80 text-xs">
          <div className="flex items-center justify-between text-stone-600">
            <span>Subtotal productos</span>
            <span className="font-semibold text-stone-800">
              {formatCurrency(subtotalAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-maribel-700" />
              <span>
                Delivery{deliveryCity ? ` (${deliveryCity})` : ''}
              </span>
            </span>
            <span className="font-semibold text-maribel-800">
              + {formatCurrency(deliveryFee)}
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-stone-500 block">
            {t('form.totalToCharge')}
          </span>
          <span className="text-[11px] text-stone-400">
            {cartItemsCount > 0
              ? `${cartItemsCount} producto(s) • ${totalQuantity} unidades`
              : 'Sin productos en el carrito'}
          </span>
        </div>
        <p className="text-2xl font-bold font-serif text-maribel-900 tracking-tight">
          {formatCurrency(totalAmount)}
        </p>
      </div>

      <div className="flex items-center space-x-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isLoading}
          className="w-1/3 py-2.5 rounded-xl text-xs font-semibold"
        >
          {t('common.cancel')}
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={onSaveSale}
          disabled={cartItemsCount === 0 || isLoading || hasStockError}
          isLoading={isLoading}
          className="w-2/3 py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
        >
          {hasStockError
            ? 'Stock insuficiente para facturar'
            : `${t('form.completeSale')} ${totalQuantity > 0 ? `(${totalQuantity})` : ''}`}
        </Button>
      </div>
    </div>
  );
};
