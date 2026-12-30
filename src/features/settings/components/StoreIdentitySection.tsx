import React from 'react';
import { Control } from 'react-hook-form';
import { Store, Building2, FileBadge, Sparkles, Gift } from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { useTranslation } from '@/locale';
import { StoreGeneralSettings } from '../types/settings.types';

interface StoreIdentitySectionProps {
  control: Control<StoreGeneralSettings>;
}

export const StoreIdentitySection: React.FC<StoreIdentitySectionProps> = ({ control }) => {
  const { t } = useTranslation('settings');

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
      <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
        <div className="p-2 bg-rose-50 text-maribel-700 rounded-xl">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {t('store.identity.title')}
          </h3>
          <p className="text-xs text-stone-500">
            {t('store.identity.subtitle')}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <ControlledInput
          name="tradeName"
          control={control}
          label={t('store.identity.tradeNameLabel')}
          placeholder={t('store.identity.tradeNamePlaceholder')}
          leftIcon={<Store className="w-4 h-4 text-stone-400" />}
          rules={{
            required: t('store.identity.tradeNameRequired'),
            minLength: { value: 3, message: t('store.identity.tradeNameMinLength') },
          }}
          helperText={t('store.identity.tradeNameHelper')}
        />

        <ControlledInput
          name="tagline"
          control={control}
          label="Subtítulo / Eslogan de marca"
          placeholder="Ej: Alta Perfumería & Regalos"
          leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
          helperText="Texto corto visible debajo del nombre en el encabezado y pie de página de la web."
        />

        <ControlledInput
          name="storeBio"
          control={control}
          label={t('store.identity.storeBioLabel')}
          placeholder={t('store.identity.storeBioPlaceholder')}
          leftIcon={<Sparkles className="w-4 h-4 text-stone-400" />}
          rules={{
            required: t('store.identity.storeBioRequired'),
          }}
          helperText={t('store.identity.storeBioHelper')}
        />

        <ControlledInput
          name="giftWrapText"
          control={control}
          label="Texto de cortesía / Empaque de regalo"
          placeholder="Ej: Incluye empaque de regalo y lazo artesanal de cortesía."
          leftIcon={<Gift className="w-4 h-4 text-rose-500" />}
          helperText="Se muestra en el carrito y resumen de compra. Si se deja vacío, no se muestra."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ControlledInput
            name="legalName"
            control={control}
            label={t('store.identity.legalNameLabel')}
            placeholder={t('store.identity.legalNamePlaceholder')}
            leftIcon={<Building2 className="w-4 h-4 text-stone-400" />}
            rules={{
              required: t('store.identity.legalNameRequired'),
            }}
            helperText={t('store.identity.legalNameHelper')}
          />

          <ControlledInput
            name="taxId"
            control={control}
            label={t('store.identity.taxIdLabel')}
            placeholder={t('store.identity.taxIdPlaceholder')}
            leftIcon={<FileBadge className="w-4 h-4 text-stone-400" />}
            rules={{
              required: t('store.identity.taxIdRequired'),
            }}
            helperText={t('store.identity.taxIdHelper')}
          />
        </div>
      </div>
    </div>
  );
};
