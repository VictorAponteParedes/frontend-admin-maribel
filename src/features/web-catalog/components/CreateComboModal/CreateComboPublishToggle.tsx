import React from 'react';
import { ToggleSwitch } from '@/componentes';
import { useTranslation } from '@/locale';

interface CreateComboPublishToggleProps {
  isActive: boolean;
  onToggle: (checked: boolean) => void;
}

export const CreateComboPublishToggle: React.FC<CreateComboPublishToggleProps> = ({
  isActive,
  onToggle,
}) => {
  const { t } = useTranslation('webCatalog');

  return (
    <div className="p-5 rounded-2xl border border-stone-200 bg-white flex items-center justify-between shadow-xs">
      <div>
        <span className="text-sm font-bold text-stone-900 block leading-tight">
          {t('comboModal.publish.title')}
        </span>
        <span className="text-xs text-stone-500 mt-0.5 block">
          {isActive
            ? t('comboModal.publish.activeDesc')
            : t('comboModal.publish.pausedDesc')}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <ToggleSwitch
          checked={isActive}
          onChange={onToggle}
          size="md"
          ariaLabel={t('comboModal.publish.ariaLabel')}
        />
        <span className={`text-xs font-bold ${isActive ? 'text-emerald-700' : 'text-stone-400'}`}>
          {isActive ? t('comboModal.publish.statusActive') : t('comboModal.publish.statusPaused')}
        </span>
      </div>
    </div>
  );
};
