import React from 'react';
import { Control } from 'react-hook-form';
import { MapPin, Globe, ExternalLink } from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { useTranslation } from '@/locale';
import { StoreGeneralSettings } from '../types/settings.types';

interface StoreLocationSectionProps {
  control: Control<StoreGeneralSettings>;
  mapsUrl?: string;
}

export const StoreLocationSection: React.FC<StoreLocationSectionProps> = ({
  control,
  mapsUrl,
}) => {
  const { t } = useTranslation('settings');

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
      <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
        <div className="p-2 bg-sky-50 text-sky-700 rounded-xl">
          <MapPin className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {t('store.location.title')}
          </h3>
          <p className="text-xs text-stone-500">
            {t('store.location.subtitle')}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <ControlledInput
          name="address"
          control={control}
          label={t('store.location.addressLabel')}
          placeholder={t('store.location.addressPlaceholder')}
          leftIcon={<MapPin className="w-4 h-4 text-stone-400" />}
          rules={{
            required: t('store.location.addressRequired'),
          }}
          helperText={t('store.location.addressHelper')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ControlledInput
            name="city"
            control={control}
            label={t('store.location.cityLabel')}
            placeholder={t('store.location.cityPlaceholder')}
            rules={{
              required: t('store.location.cityRequired'),
            }}
          />

          <ControlledInput
            name="country"
            control={control}
            label={t('store.location.countryLabel')}
            placeholder={t('store.location.countryPlaceholder')}
            rules={{
              required: t('store.location.countryRequired'),
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ControlledInput
            name="storeLatitude"
            control={control}
            type="number"
            step="any"
            label="Latitud GPS (Opcional)"
            placeholder="Ej: -22.54823"
            rules={{
              validate: (value) => {
                if (value === null || value === undefined || value === '') return true;
                const num = Number(value);
                if (Number.isNaN(num) || num < -90 || num > 90) {
                  return 'Ingresa una latitud válida (-90 a 90)';
                }
                return true;
              },
            }}
            helperText="Coordenada exacta para el pin del mapa en la web."
          />

          <ControlledInput
            name="storeLongitude"
            control={control}
            type="number"
            step="any"
            label="Longitud GPS (Opcional)"
            placeholder="Ej: -55.73359"
            rules={{
              validate: (value) => {
                if (value === null || value === undefined || value === '') return true;
                const num = Number(value);
                if (Number.isNaN(num) || num < -180 || num > 180) {
                  return 'Ingresa una longitud válida (-180 a 180)';
                }
                return true;
              },
            }}
            helperText="Coordenada exacta para el pin del mapa en la web."
          />
        </div>

        <div className="space-y-1">
          <ControlledInput
            name="mapsUrl"
            control={control}
            label={t('store.location.mapsLabel')}
            placeholder="https://maps.google.com/?q=..."
            leftIcon={<Globe className="w-4 h-4 text-stone-400" />}
            helperText={t('store.location.mapsHelper')}
          />
          {mapsUrl && (
            <div className="pt-1">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1 text-[11px] font-semibold text-sky-700 hover:text-sky-800 hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{t('store.location.testMapsLink')}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
