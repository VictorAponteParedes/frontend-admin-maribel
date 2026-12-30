import React from 'react';
import { Control } from 'react-hook-form';
import { MessageCircle, Phone, Globe } from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { useTranslation } from '@/locale';
import { StoreGeneralSettings } from '../types/settings.types';

interface StoreContactSectionProps {
  control: Control<StoreGeneralSettings>;
}

export const StoreContactSection: React.FC<StoreContactSectionProps> = ({ control }) => {
  const { t } = useTranslation('settings');

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
      <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
        <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {t('store.contact.title')}
          </h3>
          <p className="text-xs text-stone-500">
            {t('store.contact.subtitle')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ControlledInput
          name="phoneCountryCode"
          control={control}
          label="Código de país"
          placeholder="595"
          leftIcon={<Globe className="w-4 h-4 text-stone-400" />}
          helperText="Prefijo internacional (ej: 595 para Paraguay)."
        />

        <ControlledInput
          name="whatsappNumber"
          control={control}
          label={t('store.contact.whatsappLabel')}
          placeholder={t('store.contact.whatsappPlaceholder')}
          leftIcon={<MessageCircle className="w-4 h-4 text-emerald-600" />}
          rules={{
            required: t('store.contact.whatsappRequired'),
          }}
          helperText={t('store.contact.whatsappHelper')}
        />

        <ControlledInput
          name="businessPhone"
          control={control}
          label={t('store.contact.phoneLabel')}
          placeholder={t('store.contact.phonePlaceholder')}
          leftIcon={<Phone className="w-4 h-4 text-stone-400" />}
          rules={{
            required: t('store.contact.phoneRequired'),
          }}
          helperText={t('store.contact.phoneHelper')}
        />
      </div>
    </div>
  );
};
