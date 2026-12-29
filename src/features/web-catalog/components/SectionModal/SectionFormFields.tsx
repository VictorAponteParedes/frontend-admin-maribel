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
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'none', label: 'Ninguno', Icon: Ban },
  { id: 'sparkles', label: 'Destacado', Icon: Sparkles },
  { id: 'flame', label: 'Remate', Icon: Flame },
  { id: 'tag', label: 'Oferta', Icon: Tag },
  { id: 'percent', label: 'Descuento', Icon: Percent },
  { id: 'gift', label: 'Regalo', Icon: Gift },
  { id: 'baby', label: 'Niños', Icon: Baby },
  { id: 'star', label: 'Top', Icon: Star },
  { id: 'heart', label: 'Favoritos', Icon: Heart },
];

const FILTER_MODE_OPTIONS: Array<{
  id: WebSectionFilterMode;
  title: string;
  description: string;
}> = [
  {
    id: 'MANUAL',
    title: 'Selección Manual',
    description: 'Eliges exactamente qué productos entran en esta sección.',
  },
  {
    id: 'CATEGORY',
    title: 'Por Categoría',
    description: 'Se llena automáticamente con los productos de una categoría.',
  },
  {
    id: 'DISCOUNT',
    title: 'En Oferta / Remate',
    description: 'Agrupa todos los productos con Precio Especial Web menor al normal.',
  },
];

export const SectionFormFields: React.FC<SectionFormFieldsProps> = ({
  control,
}) => {
  return (
    <div className="space-y-4">
      <ControlledInput
        control={control}
        name="title"
        label="Nombre de la Sección *"
        placeholder="Ej: Zona de Remates, Perfumes para Niños..."
        rules={{
          required: 'El nombre de la sección es obligatorio',
          minLength: { value: 2, message: 'Mínimo 2 caracteres' },
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <ControlledInput
            control={control}
            name="kicker"
            label="Etiqueta superior (Opcional)"
            placeholder="Ej: LIQUIDACIÓN EXCLUSIVA"
          />
        </div>
        <ControlledInput
          control={control}
          name="displayOrder"
          label="Orden"
          type="number"
          min={0}
          placeholder="3"
          helperText="1: Combos · 2: Individuales"
        />
      </div>

      <ControlledInput
        control={control}
        name="subtitle"
        label="Subtítulo / Descripción corta (Opcional)"
        placeholder="Ej: Aprovecha precios especiales por tiempo limitado"
      />

      {/* Selector de Ícono */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-2">
          Ícono de la Sección
        </label>
        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
              {ICON_OPTIONS.map(({ id, label, Icon }) => {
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
                    <span>{label}</span>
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
          ¿Cómo se llena esta sección?
        </label>
        <Controller
          control={control}
          name="filterMode"
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-2">
              {FILTER_MODE_OPTIONS.map((opt) => {
                const selected = field.value === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => field.onChange(opt.id)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-maribel-700 bg-rose-50/70'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-stone-900">
                      {opt.title}
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      {opt.description}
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
                  Mostrar botón en el Header
                </p>
                <p className="text-[11px] text-stone-500">
                  Aparece en la barra de navegación junto a Combos e Individuales (con desplazamiento automático si hay muchas).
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
                  Mostrar bloque en la Portada (Home)
                </p>
                <p className="text-[11px] text-stone-500">
                  Exhibe una grilla de productos de esta sección en la página principal.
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
                  Sección Activa
                </p>
                <p className="text-[11px] text-stone-500">
                  Puedes pausarla cuando termine una campaña sin borrarla.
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
