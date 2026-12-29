import React from 'react';
import { WebProduct } from '../../types/webCatalog.types';
import { useEditWebProductForm } from './useEditWebProductForm';
import { EditWebProductHeader } from './EditWebProductHeader';
import { EditWebProductImageUploader } from './EditWebProductImageUploader';
import { EditWebProductVisibilityToggle } from './EditWebProductVisibilityToggle';
import { EditWebProductCategorySelector } from './EditWebProductCategorySelector';
import { EditWebProductBadgeSelector } from './EditWebProductBadgeSelector';
import { EditWebProductPriceSection } from './EditWebProductPriceSection';
import { EditWebProductDescriptionSection } from './EditWebProductDescriptionSection';
import { EditWebProductFooter } from './EditWebProductFooter';

export interface EditWebProductModalProps {
  product: WebProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<WebProduct>) => Promise<boolean | void> | void;
}

export const EditWebProductModal: React.FC<EditWebProductModalProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
}) => {
  const { state, actions } = useEditWebProductForm(product, onSave, onClose);

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <EditWebProductHeader
          productName={product.name}
          productBrand={product.brand}
          onClose={onClose}
        />

        {/* Form Body + Fixed Footer */}
        <form onSubmit={actions.handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Columna Izquierda: Multimedia, Visibilidad y Precios */}
              <div className="lg:col-span-6 space-y-5">
                <EditWebProductImageUploader
                  images={state.images}
                  onImagesChange={actions.setImages}
                />

                <EditWebProductVisibilityToggle
                  isWebVisible={state.isWebVisible}
                  onToggle={actions.setIsWebVisible}
                />

                <EditWebProductPriceSection
                  sellingPrice={product.sellingPrice}
                  webPrice={state.webPrice}
                  onPriceChange={actions.handlePriceChange}
                />
              </div>

              {/* Columna Derecha: Clasificación y Descripción */}
              <div className="lg:col-span-6 space-y-5">
                <EditWebProductCategorySelector
                  webCategory={state.webCategory}
                  onCategoryChange={actions.setWebCategory}
                />

                <EditWebProductBadgeSelector
                  webBadge={state.webBadge}
                  onBadgeChange={actions.setWebBadge}
                />

                <EditWebProductDescriptionSection
                  descriptionTitle={state.descriptionTitle}
                  description={state.description}
                  onDescriptionTitleChange={actions.setDescriptionTitle}
                  onDescriptionChange={actions.setDescription}
                />
              </div>
            </div>
          </div>

          {/* Footer de Acciones */}
          <EditWebProductFooter
            onCancel={onClose}
            isLoading={state.isSubmitting}
          />
        </form>
      </div>
    </div>
  );
};

export default EditWebProductModal;
