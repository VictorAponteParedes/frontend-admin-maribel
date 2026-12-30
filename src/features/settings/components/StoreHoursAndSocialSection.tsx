import React from 'react';
import { Control } from 'react-hook-form';
import { Clock } from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { useTranslation } from '@/locale';
import { StoreGeneralSettings } from '../types/settings.types';

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.43 6.3 6.3 0 0 0 1.93-4.52V8.62a8.2 8.2 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.97-.05z" />
  </svg>
);

interface StoreHoursAndSocialSectionProps {
  control: Control<StoreGeneralSettings>;
}

export const StoreHoursAndSocialSection: React.FC<StoreHoursAndSocialSectionProps> = ({
  control,
}) => {
  const { t } = useTranslation('settings');

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
      <div className="flex items-center space-x-3 pb-3 border-b border-stone-100">
        <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {t('store.hoursSocial.title')}
          </h3>
          <p className="text-xs text-stone-500">
            {t('store.hoursSocial.subtitle')}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <ControlledInput
          name="openingHours"
          control={control}
          label={t('store.hoursSocial.hoursLabel')}
          placeholder={t('store.hoursSocial.hoursPlaceholder')}
          leftIcon={<Clock className="w-4 h-4 text-stone-400" />}
          rules={{
            required: t('store.hoursSocial.hoursRequired'),
          }}
          helperText={t('store.hoursSocial.hoursHelper')}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ControlledInput
            name="instagramUrl"
            control={control}
            label={t('store.hoursSocial.instagramLabel')}
            placeholder="https://instagram.com/maribel_tiendaderegalos"
            leftIcon={<InstagramIcon className="w-4 h-4 text-rose-500" />}
            helperText={t('store.hoursSocial.instagramHelper')}
          />

          <ControlledInput
            name="facebookUrl"
            control={control}
            label={t('store.hoursSocial.facebookLabel')}
            placeholder="https://facebook.com/maribel_tiendaderegalos"
            leftIcon={<FacebookIcon className="w-4 h-4 text-blue-600" />}
            helperText={t('store.hoursSocial.facebookHelper')}
          />

          <ControlledInput
            name="tiktokUrl"
            control={control}
            label={t('store.hoursSocial.tiktokLabel')}
            placeholder="https://tiktok.com/@maribel_tiendaderegalos"
            leftIcon={<TikTokIcon className="w-4 h-4 text-stone-900" />}
            helperText={t('store.hoursSocial.tiktokHelper')}
          />
        </div>

        <ControlledInput
          name="footerCopyright"
          control={control}
          label={t('store.hoursSocial.copyrightLabel')}
          placeholder={t('store.hoursSocial.copyrightPlaceholder')}
          rules={{
            required: t('store.hoursSocial.copyrightRequired'),
          }}
          helperText={t('store.hoursSocial.copyrightHelper')}
        />
      </div>
    </div>
  );
};
