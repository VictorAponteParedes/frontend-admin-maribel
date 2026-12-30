import React from 'react';
import { ToggleSwitch } from '@/componentes';
import { useTranslation } from '@/locale';

interface EditWebProductVisibilityToggleProps {
  isWebVisible: boolean;
  onToggle: (checked: boolean) => void;
}

export const EditWebProductVisibilityToggle: React.FC<EditWebProductVisibilityToggleProps> = ({
  isWebVisible,
  onToggle,
}) => {
  const { t } = useTranslation('webCatalog');

  return (
    <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 flex items-center justify-between">
      <div>
        <span className="text-xs font-bold text-stone-900 block leading-tight">
          {t('editProductModal.visibility.title')}
        </span>
        <span className="text-[11px] text-stone-500">
          {isWebVisible
            ? t('editProductModal.visibility.visibleDesc')
            : t('editProductModal.visibility.hiddenDesc')}
        </span>
      </div>

      <ToggleSwitch
        checked={isWebVisible}
        onChange={onToggle}
        size="md"
        ariaLabel={t('editProductModal.visibility.ariaLabel')}
      />
    </div>
  );
};
