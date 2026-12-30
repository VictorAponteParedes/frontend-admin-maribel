import React, { useState } from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { formatGuarani, parseGuarani } from '@/utils/formatters';
import { useTranslation } from '@/locale';
import { CityLocation } from '../../services/locations.service';

interface CityRowProps {
  city: CityLocation;
  departmentDefaultFee: number;
  onUpdateCity: (
    cityId: string,
    payload: { deliveryFee?: number | null; isActive?: boolean }
  ) => Promise<boolean>;
  onDeleteCity: (cityId: string) => Promise<boolean>;
}

export const CityRow: React.FC<CityRowProps> = ({
  city,
  departmentDefaultFee,
  onUpdateCity,
  onDeleteCity,
}) => {
  const { t } = useTranslation('settings');
  const [feeInput, setFeeInput] = useState<string>(
    city.deliveryFee !== null ? formatGuarani(city.deliveryFee) : ''
  );
  const [isSaving, setIsSaving] = useState(false);

  const currentNumeric = feeInput.trim() === '' ? null : parseGuarani(feeInput);
  const hasChanged = currentNumeric !== city.deliveryFee;

  const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw.replace(/\D/g, '') === '') {
      setFeeInput('');
      return;
    }
    setFeeInput(formatGuarani(parseGuarani(raw)));
  };

  const handleSaveFee = async () => {
    if (!hasChanged || isSaving) return;
    setIsSaving(true);
    try {
      await onUpdateCity(city.id, { deliveryFee: currentNumeric });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDepartment = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const ok = await onUpdateCity(city.id, { deliveryFee: null });
      if (ok) setFeeInput('');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (next: boolean) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onUpdateCity(city.id, { isActive: next });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      t('shipping.cityRow.deleteConfirm', { name: city.name })
    );
    if (!confirmed) return;
    await onDeleteCity(city.id);
  };

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
        city.isActive
          ? 'bg-white border-stone-200/80'
          : 'bg-stone-50/70 border-stone-200/50 opacity-70'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <ToggleSwitch
          checked={city.isActive}
          onChange={handleToggleActive}
          disabled={isSaving}
          size="sm"
          activeColor="bg-emerald-600"
          ariaLabel={t('shipping.cityRow.toggleAriaLabel', { name: city.name })}
        />
        <div className="min-w-0">
          <p className="text-xs font-bold text-stone-900 truncate">{city.name}</p>
          <p className="text-[11px] text-stone-500">
            {city.deliveryFee !== null ? (
              <span className="text-maribel-700 font-semibold">
                {t('shipping.cityRow.customFee', { fee: formatGuarani(city.deliveryFee) })}
              </span>
            ) : (
              <span>
                {t('shipping.cityRow.inheritedFee', { fee: formatGuarani(departmentDefaultFee) })}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="relative w-36">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-stone-400">
            Gs.
          </span>
          <input
            type="text"
            value={feeInput}
            onChange={handleFeeChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveFee();
              }
            }}
            placeholder={formatGuarani(departmentDefaultFee)}
            className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-maribel-700"
          />
        </div>

        <button
          type="button"
          onClick={handleSaveFee}
          disabled={!hasChanged || isSaving}
          title={t('shipping.cityRow.saveFeeTooltip')}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            hasChanged
              ? 'bg-maribel-700 border-maribel-700 text-white hover:bg-maribel-800'
              : 'bg-stone-50 border-stone-200 text-stone-300 cursor-not-allowed'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
        </button>

        {city.deliveryFee !== null && (
          <button
            type="button"
            onClick={handleResetToDepartment}
            disabled={isSaving}
            title={t('shipping.cityRow.resetFeeTooltip')}
            className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-maribel-700 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleDelete}
          disabled={isSaving}
          title={t('shipping.cityRow.deleteTooltip')}
          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
