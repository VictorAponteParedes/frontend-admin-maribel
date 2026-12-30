import React from 'react';
import { Control, Controller, useWatch } from 'react-hook-form';
import { Megaphone, Sparkles, EyeOff, Truck } from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { ToggleSwitch } from '@/componentes';
import { useTranslation } from '@/locale';
import { StoreGeneralSettings } from '../types/settings.types';

export interface StoreAnnouncementSectionProps {
  control: Control<StoreGeneralSettings>;
}

export const StoreAnnouncementSection: React.FC<StoreAnnouncementSectionProps> = ({
  control,
}) => {
  const { t } = useTranslation('settings');
  const watchedActive = useWatch({
    control,
    name: 'announcementActive',
    defaultValue: true,
  });

  const watchedText = useWatch({
    control,
    name: 'announcementText',
    defaultValue: '',
  });

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
      {/* Encabezado de la Sección */}
      <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
        <div className="p-2 bg-rose-50 text-maribel-700 rounded-xl">
          <Megaphone className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {t('store.announcement.title')}
          </h3>
          <p className="text-xs text-stone-500">
            {t('store.announcement.subtitle')}
          </p>
        </div>
      </div>

      {/* Switch de Activación / Ocultación */}
      <Controller
        name="announcementActive"
        control={control}
        render={({ field: { value, onChange } }) => (
          <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 flex items-center justify-between transition-colors">
            <div>
              <span className="text-xs font-bold text-stone-900 block leading-tight">
                {t('store.announcement.toggleTitle')}
              </span>
              <span className="text-[11px] text-stone-500">
                {value
                  ? t('store.announcement.toggleActiveDesc')
                  : t('store.announcement.toggleInactiveDesc')}
              </span>
            </div>

            <ToggleSwitch
              checked={Boolean(value)}
              onChange={onChange}
              size="md"
              ariaLabel={t('store.announcement.toggleAriaLabel')}
            />
          </div>
        )}
      />

      {/* Campo de Texto del Anuncio */}
      <div className="space-y-4">
        <ControlledInput
          name="announcementText"
          control={control}
          label={t('store.announcement.textLabel')}
          placeholder={t('store.announcement.textPlaceholder')}
          leftIcon={<Sparkles className="w-4 h-4 text-stone-400" />}
          rules={{
            required: watchedActive
              ? t('store.announcement.textRequired')
              : false,
            maxLength: {
              value: 200,
              message: t('store.announcement.textMaxLength'),
            },
          }}
          helperText={t('store.announcement.textHelper')}
        />

        {/* Monto de Envío Gratis */}
        <ControlledInput
          name="freeShippingThreshold"
          control={control}
          type="number"
          label={t('store.announcement.freeShippingLabel')}
          placeholder="250000"
          leftIcon={<Truck className="w-4 h-4 text-stone-400" />}
          helperText={t('store.announcement.freeShippingHelper')}
        />
      </div>

      {/* Vista previa en tiempo real estilo Web Store */}
      <div className="space-y-2 pt-2 border-t border-stone-100">
        <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500">
          <span>{t('store.announcement.previewLabel')}</span>
          <span className="text-[10px] text-stone-400">
            {watchedActive ? t('store.announcement.previewLive') : t('store.announcement.previewHidden')}
          </span>
        </div>

        {watchedActive ? (
          <div className="w-full bg-[#5a061a] text-white text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-2 text-center shadow-xs transition-all">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate font-medium">
              {watchedText || t('store.announcement.previewPlaceholder')}
            </span>
          </div>
        ) : (
          <div className="w-full bg-stone-100 border border-dashed border-stone-200 text-stone-400 text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2">
            <EyeOff className="w-4 h-4 text-stone-400" />
            <span>{t('store.announcement.previewHiddenMessage')}</span>
          </div>
        )}
      </div>
    </div>
  );
};
