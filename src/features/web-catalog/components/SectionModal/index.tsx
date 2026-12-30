import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Check, Layers } from 'lucide-react';
import { Button } from '@/components/ui';
import { useTranslation } from '@/locale';
import {
  WebProduct,
  WebSection,
  WebSectionPayload,
} from '../../types/webCatalog.types';
import { SectionFormFields, SectionFormValues } from './SectionFormFields';
import { SectionProductsPicker } from './SectionProductsPicker';

export interface SectionModalProps {
  isOpen: boolean;
  section: WebSection | null;
  products: WebProduct[];
  onClose: () => void;
  onSave: (
    payload: WebSectionPayload,
    sectionId?: string
  ) => Promise<WebSection | null>;
}

export const SectionModal: React.FC<SectionModalProps> = ({
  isOpen,
  section,
  products,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation('webCatalog');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } =
    useForm<SectionFormValues>({
      defaultValues: {
        title: '',
        kicker: '',
        subtitle: '',
        icon: 'sparkles',
        filterMode: 'MANUAL',
        categoryName: '',
        showInHome: true,
        showInHeader: true,
        isActive: true,
        displayOrder: '0',
      },
      mode: 'onTouched',
    });

  const filterMode = watch('filterMode');
  const categoryName = watch('categoryName');

  useEffect(() => {
    if (!isOpen) return;

    if (section) {
      reset({
        title: section.title,
        kicker: section.kicker || '',
        subtitle: section.subtitle || '',
        icon: section.icon || 'sparkles',
        filterMode: section.filterMode || 'MANUAL',
        categoryName: section.categoryName || '',
        showInHome: section.showInHome,
        showInHeader: section.showInHeader,
        isActive: section.isActive,
        displayOrder: String(section.displayOrder ?? 0),
      });
      setSelectedProductIds(section.productIds || []);
    } else {
      reset({
        title: '',
        kicker: '',
        subtitle: '',
        icon: 'sparkles',
        filterMode: 'MANUAL',
        categoryName: '',
        showInHome: true,
        showInHeader: true,
        isActive: true,
        displayOrder: '0',
      });
      setSelectedProductIds([]);
    }
  }, [isOpen, section, reset]);

  if (!isOpen) return null;

  const handleToggleProduct = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const onSubmit = async (values: SectionFormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const payload: WebSectionPayload = {
        title: values.title.trim(),
        kicker: values.kicker.trim() || undefined,
        subtitle: values.subtitle.trim() || undefined,
        icon: values.icon,
        filterMode: values.filterMode,
        categoryName:
          values.filterMode === 'CATEGORY'
            ? values.categoryName.trim() || undefined
            : undefined,
        showInHome: values.showInHome,
        showInHeader: values.showInHeader,
        isActive: values.isActive,
        displayOrder: Math.max(0, parseInt(values.displayOrder, 10) || 0),
        productIds:
          values.filterMode === 'MANUAL' ? selectedProductIds : undefined,
      };

      const saved = await onSave(payload, section?.id);
      if (saved) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-maribel-700 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                {section ? t('sectionModal.editTitle') : t('sectionModal.createTitle')}
              </h3>
              <p className="text-xs text-stone-500">
                {t('sectionModal.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('sectionModal.closeAriaLabel')}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body + Fixed Footer */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <SectionFormFields control={control} />
              </div>

              <div className="lg:col-span-7">
                <SectionProductsPicker
                  filterMode={filterMode}
                  products={products}
                  selectedProductIds={selectedProductIds}
                  onToggleProduct={handleToggleProduct}
                  categoryName={categoryName}
                  onCategoryChange={(cat) => setValue('categoryName', cat)}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-stone-50/70 border-t border-stone-200/80 flex justify-end gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t('sectionModal.cancelButton')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              isLoading={isSubmitting}
              leftIcon={<Check className="w-4 h-4" />}
            >
              {section ? t('sectionModal.saveButton') : t('sectionModal.createButton')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SectionModal;
