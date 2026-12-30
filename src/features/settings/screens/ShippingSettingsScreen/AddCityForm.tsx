import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { Button, ControlledInput } from '@/components/ui';
import { parseGuarani } from '@/utils/formatters';
import { useTranslation } from '@/locale';

interface AddCityFormValues {
  name: string;
  deliveryFee: string;
}

interface AddCityFormProps {
  departmentId: string;
  departmentName: string;
  onAddCity: (payload: {
    departmentId: string;
    name: string;
    deliveryFee?: number | null;
  }) => Promise<unknown>;
}

export const AddCityForm: React.FC<AddCityFormProps> = ({
  departmentId,
  departmentName,
  onAddCity,
}) => {
  const { t } = useTranslation('settings');
  const [isAdding, setIsAdding] = useState(false);

  const { control, handleSubmit, reset } = useForm<AddCityFormValues>({
    defaultValues: { name: '', deliveryFee: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: AddCityFormValues) => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      const feeDigits = values.deliveryFee.replace(/\D/g, '');
      const deliveryFee = feeDigits ? parseGuarani(feeDigits) : null;
      const created = await onAddCity({
        departmentId,
        name: values.name.trim(),
        deliveryFee,
      });
      if (created) {
        reset({ name: '', deliveryFee: '' });
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="p-3.5 rounded-xl bg-stone-50/90 border border-stone-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
    >
      <div className="sm:col-span-6">
        <ControlledInput
          control={control}
          name="name"
          label={t('shipping.addCity.label', { department: departmentName })}
          placeholder={t('shipping.addCity.placeholder')}
          rules={{ required: t('shipping.addCity.required') }}
        />
      </div>

      <div className="sm:col-span-4">
        <ControlledInput
          control={control}
          name="deliveryFee"
          label={t('shipping.addCity.feeLabel')}
          placeholder={t('shipping.addCity.feePlaceholder')}
        />
      </div>

      <div className="sm:col-span-2">
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isAdding}
          disabled={isAdding}
          leftIcon={<Plus className="w-4 h-4" />}
          className="w-full"
        >
          {t('shipping.addCity.addButton')}
        </Button>
      </div>
    </form>
  );
};
