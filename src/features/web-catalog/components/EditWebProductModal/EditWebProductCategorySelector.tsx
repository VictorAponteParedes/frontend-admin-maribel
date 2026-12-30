import React from 'react';
import { CategorySelect } from '@/componentes';
import { useTranslation } from '@/locale';
import { WebCategory } from '../../types/webCatalog.types';

export interface EditWebProductCategorySelectorProps {
  webCategory: WebCategory;
  onCategoryChange: (cat: WebCategory) => void;
}

export const EditWebProductCategorySelector: React.FC<EditWebProductCategorySelectorProps> = ({
  webCategory,
  onCategoryChange,
}) => {
  const { t } = useTranslation('webCatalog');

  return (
    <CategorySelect
      label={t('editProductModal.category.label')}
      value={webCategory}
      onChange={onCategoryChange}
      placeholder={t('editProductModal.category.placeholder')}
      size="md"
    />
  );
};

