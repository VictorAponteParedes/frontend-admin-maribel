import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Boxes,
  Eye,
  EyeOff,
  Save,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { RoutesView } from '@/navigation/routes';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useInventoryStore } from '@/store/useInventoryStore';
import { toast } from '@/store/useToastStore';
import { useTranslation } from '@/locale';
import { formatCurrency } from '@/utils/formatters';
import { resolveImageUrl } from '@/services/files.service';

export const InventorySettingsScreen: React.FC = () => {
  const { t } = useTranslation('settings');
  const navigate = useNavigate();
  const { settings, isLoading, fetchSettings, saveSettings } = useSettingsStore();
  const { products, fetchProducts } = useInventoryStore();

  const [showStockInWeb, setShowStockInWeb] = useState<boolean>(
    settings.showStockInWeb ?? true
  );
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(
    settings.lowStockThreshold ?? 5
  );
  const [blockOutOfStockOrders, setBlockOutOfStockOrders] = useState<boolean>(
    settings.blockOutOfStockOrders ?? true
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    fetchSettings();
    if (products.length === 0) {
      fetchProducts();
    }
  }, [fetchSettings, fetchProducts, products.length]);

  const affectedProducts = products.filter((p) => p.stock <= lowStockThreshold);
  const previewProduct =
    products.find((p) => p.isWebVisible) || products[0] || null;

  useEffect(() => {
    setShowStockInWeb(settings.showStockInWeb ?? true);
    setLowStockThreshold(settings.lowStockThreshold ?? 5);
    setBlockOutOfStockOrders(settings.blockOutOfStockOrders ?? true);
  }, [
    settings.showStockInWeb,
    settings.lowStockThreshold,
    settings.blockOutOfStockOrders,
  ]);

  const hasChanges =
    showStockInWeb !== (settings.showStockInWeb ?? true) ||
    lowStockThreshold !== (settings.lowStockThreshold ?? 5) ||
    blockOutOfStockOrders !== (settings.blockOutOfStockOrders ?? true);

  const handleToggleShowStock = async (nextValue: boolean) => {
    const previousValue = showStockInWeb;
    setShowStockInWeb(nextValue);
    setIsSaving(true);
    try {
      await saveSettings({ showStockInWeb: nextValue });
      toast.success(
        nextValue ? t('toasts.stockVisibleTitle') : t('toasts.stockHiddenTitle'),
        nextValue
          ? t('toasts.stockVisibleMessage')
          : t('toasts.stockHiddenMessage')
      );
    } catch {
      setShowStockInWeb(previousValue);
      toast.error(
        t('toasts.saveErrorTitle'),
        t('toasts.stockVisibilityErrorMessage')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleBlockOutOfStock = async (nextValue: boolean) => {
    const previousValue = blockOutOfStockOrders;
    setBlockOutOfStockOrders(nextValue);
    setIsSaving(true);
    try {
      await saveSettings({ blockOutOfStockOrders: nextValue });
      toast.success(
        t('toasts.inventorySavedTitle'),
        nextValue
          ? t('toasts.blockEnabledMessage')
          : t('toasts.blockDisabledMessage')
      );
    } catch {
      setBlockOutOfStockOrders(previousValue);
      toast.error(
        t('toasts.saveErrorTitle'),
        t('toasts.blockRuleErrorMessage')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveSettings({
        showStockInWeb,
        lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 5),
        blockOutOfStockOrders,
      });
      toast.success(
        t('toasts.inventorySavedTitle'),
        t('toasts.inventoryRulesSavedMessage')
      );
    } catch {
      toast.error(
        t('toasts.saveErrorTitle'),
        t('toasts.inventoryRulesErrorMessage')
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-stone-500 mb-1">
            <span>{t('breadcrumb.system')}</span>
            <span>/</span>
            <span>{t('breadcrumb.settings')}</span>
            <span>/</span>
            <span className="text-maribel-700 font-semibold">
              {t('breadcrumb.inventory')}
            </span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 tracking-tight flex items-center gap-2">
            <Boxes className="w-6 h-6 text-maribel-700" />
            <span>{t('inventory.title')}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {t('inventory.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => navigate(RoutesView.SETTINGS_STORE)}
            leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
          >
            <span>{t('common.goToStoreSettings')}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={!hasChanges || isSaving || isLoading}
            isLoading={isSaving}
            leftIcon={<Save className="w-3.5 h-3.5" />}
          >
            <span>{t('common.saveChanges')}</span>
          </Button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Principal de Ajustes */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Visibilidad de Stock en la Web */}
          <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-maribel-700 flex items-center justify-center shrink-0">
                  {showStockInWeb ? (
                    <Eye className="w-5 h-5" />
                  ) : (
                    <EyeOff className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif text-stone-900">
                    {t('inventory.showStockTitle')}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    {t('inventory.showStockDesc')}
                  </p>
                </div>
              </div>

              <ToggleSwitch
                checked={showStockInWeb}
                onChange={handleToggleShowStock}
                disabled={isSaving}
                size="md"
                activeColor="bg-maribel-700"
                ariaLabel={t('inventory.showStockAriaLabel')}
              />
            </div>

            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/70 text-xs text-stone-600 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {showStockInWeb
                  ? t('inventory.transparentMode')
                  : t('inventory.boutiqueMode')}
              </span>
            </div>
          </div>

          {/* Card 2: Protección contra Sobreventa y Reglas de Stock */}
          <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif text-stone-900">
                    {t('inventory.blockTitle')}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    {t('inventory.blockDesc')}
                  </p>
                </div>
              </div>

              <ToggleSwitch
                checked={blockOutOfStockOrders}
                onChange={handleToggleBlockOutOfStock}
                disabled={isSaving}
                size="md"
                activeColor="bg-emerald-600"
                ariaLabel={t('inventory.blockAriaLabel')}
              />
            </div>

            <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="lowStockThreshold"
                  className="text-xs font-bold text-stone-800 flex items-center gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t('inventory.thresholdLabel')}</span>
                </label>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {t('inventory.thresholdDesc')}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  id="lowStockThreshold"
                  type="number"
                  min={1}
                  max={50}
                  value={lowStockThreshold}
                  onChange={(e) =>
                    setLowStockThreshold(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="w-20 px-3 py-2 rounded-xl border border-stone-300 text-center text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-maribel-600/20 focus:border-maribel-700"
                />
                <span className="text-xs font-semibold text-stone-500">{t('inventory.unitsShort')}</span>
              </div>
            </div>

            {/* Lista en vivo de productos actualmente en alerta según este umbral */}
            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">
                  {t('inventory.alertListTitle', { threshold: lowStockThreshold, count: affectedProducts.length })}
                </span>
                {affectedProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate(RoutesView.STOCK_ENTRY)}
                    className="text-[11px] font-bold text-maribel-700 hover:underline cursor-pointer"
                  >
                    {t('inventory.goToStockEntry')}
                  </button>
                )}
              </div>

              {affectedProducts.length === 0 ? (
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  {t('inventory.allAboveThreshold', { threshold: lowStockThreshold })}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {affectedProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs ${
                        prod.stock <= 0
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-amber-50/70 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <span className="font-bold uppercase text-[10px] mr-1.5">
                          {prod.brand}
                        </span>
                        <span className="font-medium">{prod.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            prod.stock <= 0
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-200/80 text-amber-900'
                          }`}
                        >
                          {prod.stock <= 0
                            ? t('inventory.outOfStockBadge')
                            : t('inventory.unitsBadge', { count: prod.stock })}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `${RoutesView.STOCK_ENTRY}?barcode=${encodeURIComponent(
                                prod.barcode
                              )}&productId=${encodeURIComponent(prod.id)}`
                            )
                          }
                          className="px-2 py-0.5 rounded-lg bg-maribel-700 hover:bg-maribel-800 text-white text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          {t('inventory.restockButton')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Vista Previa en Tiempo Real de la Tarjeta Web */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-maribel-700">
                  {t('inventory.preview.kicker')}
                </span>
                <h4 className="text-sm font-bold font-serif text-stone-900">
                  {t('inventory.preview.title')}
                </h4>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  showStockInWeb
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-stone-100 text-stone-600 border-stone-200'
                }`}
              >
                {showStockInWeb ? t('inventory.preview.visibleBadge') : t('inventory.preview.hiddenBadge')}
              </span>
            </div>

            {/* Simulación del ProductCard de la Web usando un producto real de BD */}
            {previewProduct ? (
              <div className="max-w-[260px] mx-auto bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden">
                <div className="relative bg-stone-100 h-36 flex items-center justify-center overflow-hidden">
                  {previewProduct.imageUrl ? (
                    <img
                      src={resolveImageUrl(previewProduct.imageUrl)}
                      alt={previewProduct.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-10 h-10 text-stone-300" />
                  )}
                  {previewProduct.size && (
                    <span className="absolute bottom-2 right-2 bg-white/95 text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded shadow-2xs">
                      {previewProduct.size}
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9b7036] truncate">
                      {previewProduct.brand}
                    </span>
                    {showStockInWeb && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                          previewProduct.stock <= 0
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : previewProduct.stock <= lowStockThreshold
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {previewProduct.stock <= 0
                          ? 'Agotado'
                          : `Stock: ${previewProduct.stock} uds`}
                      </span>
                    )}
                  </div>
                  <p className="font-serif font-bold text-sm text-stone-900 truncate">
                    {previewProduct.name}
                  </p>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="font-bold text-sm text-[#5a061a]">
                      {formatCurrency(previewProduct.price)}
                    </span>
                    <span className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-rose-50 text-[#5a061a]">
                      {t('inventory.preview.addButton')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-[260px] mx-auto bg-stone-50 rounded-2xl border border-dashed border-stone-200 p-6 text-center text-xs text-stone-400">
                Aún no hay productos cargados en el inventario para previsualizar.
              </div>
            )}

            <p className="text-[11px] text-stone-500 text-center leading-relaxed">
              {t('inventory.preview.footerNote')}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
