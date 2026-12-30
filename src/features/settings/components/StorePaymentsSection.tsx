import React from 'react';
import { Control, Controller, useFieldArray } from 'react-hook-form';
import { Landmark, CreditCard, Plus, Trash2 } from 'lucide-react';
import { Button, ControlledInput } from '@/components/ui';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { StoreGeneralSettings } from '../types/settings.types';

interface StorePaymentsSectionProps {
  control: Control<StoreGeneralSettings>;
}

export const StorePaymentsSection: React.FC<StorePaymentsSectionProps> = ({
  control,
}) => {
  const {
    fields: bankFields,
    append: appendBank,
    remove: removeBank,
  } = useFieldArray({
    control,
    name: 'bankDetails',
  });

  const {
    fields: paymentFields,
    append: appendPayment,
    remove: removePayment,
  } = useFieldArray({
    control,
    name: 'paymentMethods',
  });

  return (
    <div className="space-y-6">
      {/* Cuentas Bancarias */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-50 text-maribel-700 rounded-xl">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Cuentas Bancarias (Transferencias)
              </h3>
              <p className="text-xs text-stone-500">
                Cuentas que se mostrarán en el checkout de la tienda web.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="xs"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() =>
              appendBank({
                bank: '',
                accountType: 'Cuenta Corriente',
                accountNumber: '',
                holder: '',
                ruc: '',
              })
            }
          >
            Agregar cuenta
          </Button>
        </div>

        {bankFields.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6 bg-stone-50/70 rounded-xl border border-dashed border-stone-200">
            No hay cuentas bancarias configuradas. Agrega una para mostrarla en el checkout.
          </p>
        ) : (
          <div className="space-y-4">
            {bankFields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/80 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700">
                    Cuenta #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBank(index)}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ControlledInput
                    name={`bankDetails.${index}.bank`}
                    control={control}
                    label="Entidad Bancaria"
                    placeholder="Ej: Banco Itaú"
                    rules={{ required: 'El banco es obligatorio' }}
                  />
                  <ControlledInput
                    name={`bankDetails.${index}.accountType`}
                    control={control}
                    label="Tipo de Cuenta"
                    placeholder="Ej: Caja de Ahorro / Cuenta Corriente"
                  />
                  <ControlledInput
                    name={`bankDetails.${index}.accountNumber`}
                    control={control}
                    label="Número de Cuenta / Alias"
                    placeholder="Ej: 720019283"
                    rules={{ required: 'El número de cuenta es obligatorio' }}
                  />
                  <ControlledInput
                    name={`bankDetails.${index}.holder`}
                    control={control}
                    label="Titular"
                    placeholder="Nombre del titular"
                    rules={{ required: 'El titular es obligatorio' }}
                  />
                  <div className="sm:col-span-2">
                    <ControlledInput
                      name={`bankDetails.${index}.ruc`}
                      control={control}
                      label="RUC / CI del Titular"
                      placeholder="Ej: 4815234-7"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Métodos de Pago */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Métodos de Pago en Checkout
              </h3>
              <p className="text-xs text-stone-500">
                Personaliza los nombres, descripciones y estado activo de tus métodos de pago.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="xs"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() =>
              appendPayment({
                code: `METHOD_${paymentFields.length + 1}`,
                label: '',
                description: '',
                isActive: true,
              })
            }
          >
            Agregar método
          </Button>
        </div>

        {paymentFields.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6 bg-stone-50/70 rounded-xl border border-dashed border-stone-200">
            Si no agregas métodos personalizados, la web mostrará Transferencia Bancaria (SIPAP) con tus cuentas configuradas arriba.
          </p>
        ) : (
          <div className="space-y-4">
            {paymentFields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/80 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-700">
                      Método #{index + 1}
                    </span>
                    <Controller
                      name={`paymentMethods.${index}.isActive`}
                      control={control}
                      render={({ field: toggleField }) => (
                        <div className="flex items-center gap-2">
                          <ToggleSwitch
                            checked={Boolean(toggleField.value)}
                            onChange={toggleField.onChange}
                          />
                          <span className="text-[11px] font-medium text-stone-600">
                            {toggleField.value ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                      )}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removePayment(index)}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ControlledInput
                    name={`paymentMethods.${index}.code`}
                    control={control}
                    label="Código interno"
                    placeholder="Ej: BANK_TRANSFER"
                    rules={{ required: 'El código es obligatorio' }}
                  />
                  <ControlledInput
                    name={`paymentMethods.${index}.label`}
                    control={control}
                    label="Nombre visible"
                    placeholder="Ej: Transferencia Bancaria (SIPAP)"
                    rules={{ required: 'El nombre es obligatorio' }}
                  />
                  <div className="sm:col-span-2">
                    <ControlledInput
                      name={`paymentMethods.${index}.description`}
                      control={control}
                      label="Descripción (Opcional)"
                      placeholder="Ej: Abonás por transferencia directa desde cualquier banco o billetera."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
