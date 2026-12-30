import React from 'react';
import { Control, Controller } from 'react-hook-form';
import {
  Ban,
  Sparkles,
  Flame,
  Tag,
  Percent,
  Gift,
  Baby,
  Star,
  Heart,
} from 'lucide-react';
import { ControlledInput } from '@/components/ui';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { useTranslation } from '@/locale';
import {
  WebSectionFilterMode,
  WebSectionIcon,
} from '../../types/webCatalog.types';

export interface SectionFormValues {
  title: string;
  kicker: string;
  subtitle: string;
  icon: WebSectionIcon;
  filterMode: WebSectionFilterMode;
  categoryName: string;
  showInHome: boolean;
  showInHeader: boolean;
  isActive: boolean;
  displayOrder: string;
}

interface SectionFormFieldsProps {
  control: Control<SectionFormValues>;
}

const ICON_OPTIONS: Array<{
  id: WebSectionIcon;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'none', Icon: Ban },
  { id: 'sparkles', Icon: Sparkles },
  { id: 'flame', Icon: Flame },
  { id: 'tag', Icon: Tag },
  { id: 'percent', Icon: Percent },
  { id: 'gift', Icon: Gift },
  { id: 'baby', Icon: Baby },
  { id: 'star', Icon: Star },
  { id: 'heart', Icon: Heart },
];

const FILTER_MODE_IDS: WebSectionFilterMode[] = ['MANUAL', 'CATEGORY', 'DISCOUNT'];

export const SectionFormFields: React.FC<SectionFormFieldsProps> = ({
  control,
}) => {
  const { t } = useTranslation('webCatalog');

  return (
    <div className="space-y-4">
      <ControlledInput
        control={control}
        name="title"
        label={t('sectionModal.fields.titleLabel')}
        placeholder={t('sectionModal.fields.titlePlaceholder')}
        rules={{
          required: t('sectionModal.fields.titleRequired'),
          minLength: { value: 2, message: t('sectionModal.fields.titleMinLength') },
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <ControlledInput
            control={control}
            name="kicker"
            label={t('sectionModal.fields.kickerLabel')}
            placeholder={t('sectionModal.fields.kickerPlaceholder')}
          />
        </div>
        <ControlledInput
          control={control}
          name="displayOrder"
          label={t('sectionModal.fields.orderLabel')}
          type="number"
          min={0}
          placeholder="3"
          helperText={t('sectionModal.fields.orderHelper')}
        />
      </div>

      <ControlledInput
        control={control}
        name="subtitle"
        label={t('sectionModal.fields.subtitleLabel')}
        placeholder={t('sectionModal.fields.subtitlePlaceholder')}
      />

      {/* Selector de Ícono */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-2">
          {t('sectionModal.fields.iconLabel')}
        </label>
        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
              {ICON_OPTIONS.map(({ id, Icon }) => {
                const selected = field.value === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => field.onChange(id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl border text-[11px] font-medium transition-all cursor-pointer ${
                      selected
                        ? 'border-maribel-700 bg-rose-50 text-maribel-900 font-semibold shadow-2xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        selected ? 'text-maribel-700' : 'text-stone-400'
                      }`}
                    />
                    <span>{t(`sectionModal.fields.icons.${id}`)}</span>
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      {/* Modo de productos */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-2">
          {t('sectionModal.fields.filterModeLabel')}
        </label>
        <Controller
          control={control}
          name="filterMode"
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-2">
              {FILTER_MODE_IDS.map((modeId) => {
                const selected = field.value === modeId;
                return (
                  <button
                    key={modeId}
                    type="button"
                    onClick={() => field.onChange(modeId)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-maribel-700 bg-rose-50/70'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-stone-900">
                      {t(`sectionModal.fields.filterModeOptions.${modeId}.title`)}
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      {t(`sectionModal.fields.filterModeOptions.${modeId}.description`)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      {/* Visibilidad */}
      <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-3">
        <Controller
          control={control}
          name="showInHeader"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-stone-800">
                  {t('sectionModal.fields.showInHeaderTitle')}
                </p>
                <p className="text-[11px] text-stone-500">
                  {t('sectionModal.fields.showInHeaderDesc')}
                </p>
              </div>
              <ToggleSwitch
                checked={field.value}
                onChange={field.onChange}
                size="sm"
                activeColor="bg-maribel-700"
              />
            </div>
          )}
        />

        <Controller
          control={control}
          name="showInHome"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-stone-200/70">
              <div>
                <p className="text-xs font-bold text-stone-800">
                  {t('sectionModal.fields.showInHomeTitle')}
                </p>
                <p className="text-[11px] text-stone-500">
                  {t('sectionModal.fields.showInHomeDesc')}
                </p>
              </div>
              <ToggleSwitch
                checked={field.value}
                onChange={field.onChange}
                size="sm"
                activeColor="bg-emerald-600"
              />
            </div>
          )}
        />

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-stone-200/70">
              <div>
                <p className="text-xs font-bold text-stone-800">
                  {t('sectionModal.fields.isActiveTitle')}
                </p>
                <p className="text-[11px] text-stone-500">
                  {t('sectionModal.fields.isActiveDesc')}
                </p>
              </div>
              <ToggleSwitch
                checked={field.value}
                onChange={field.onChange}
                size="sm"
                activeColor="bg-emerald-600"
              />
            </div>
          )}
        />
      </div>
    </div>
  );
};
