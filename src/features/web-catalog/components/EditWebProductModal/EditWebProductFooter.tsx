import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui';

interface EditWebProductFooterProps {
  onCancel: () => void;
  isLoading?: boolean;
}

export const EditWebProductFooter: React.FC<EditWebProductFooterProps> = ({
  onCancel,
  isLoading = false,
}) => {
  return (
    <div className="px-6 py-4 bg-stone-50/70 border-t border-stone-200/80 flex justify-end gap-2.5 shrink-0">
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onCancel}
        disabled={isLoading}
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={isLoading}
        isLoading={isLoading}
        leftIcon={<Check className="w-4 h-4" />}
      >
        Guardar Ficha Web
      </Button>
    </div>
  );
};
