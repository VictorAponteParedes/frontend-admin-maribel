import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Tag, Plus, Edit3, Trash2, Search, X, Save } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Button, ControlledInput } from '@/components/ui';
import { ConfirmModal, ToggleSwitch } from '@/componentes';
import { useProductBadgesStore } from '../../store/useProductBadgesStore';
import { ProductBadge } from '../../types/productBadge.types';

interface BadgeFormValues {
  name: string;
  displayOrder: number;
}

export const ProductBadgesScreen: React.FC = () => {
  const {
    badges,
    isLoading,
    fetchBadges,
    createBadge,
    updateBadge,
    toggleBadgeActive,
    deleteBadge,
  } = useProductBadgesStore();

  const [search, setSearch] = useState('');
  const [editingBadge, setEditingBadge] = useState<ProductBadge | null>(null);
  const [badgeToDelete, setBadgeToDelete] = useState<ProductBadge | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<BadgeFormValues>({
    defaultValues: { name: '', displayOrder: 0 },
    mode: 'onTouched',
  });

  useEffect(() => {
    fetchBadges(true);
  }, [fetchBadges]);

  const handleStartEdit = (badge: ProductBadge) => {
    setEditingBadge(badge);
    reset({ name: badge.name, displayOrder: badge.displayOrder });
  };

  const handleCancelEdit = () => {
    setEditingBadge(null);
    reset({ name: '', displayOrder: badges.length + 1 });
  };

  const onSubmit = async (data: BadgeFormValues) => {
    const cleanName = data.name.trim();
    if (!cleanName) return;

    if (editingBadge) {
      const updated = await updateBadge(editingBadge.id, {
        name: cleanName,
        displayOrder: Number(data.displayOrder || 0),
      });
      if (updated) {
        setEditingBadge(null);
        reset({ name: '', displayOrder: badges.length + 1 });
      }
    } else {
      const created = await createBadge({
        name: cleanName,
        displayOrder: Number(data.displayOrder || badges.length + 1),
        isActive: true,
      });
      if (created) {
        reset({ name: '', displayOrder: badges.length + 2 });
      }
    }
  };

  const filtered = badges.filter((b) =>
    b.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <Header
        title="Etiquetas de Productos"
        subtitle="Administra los badges destacados que puedes asignar a cada producto en la ficha web (ej: Más Vendido, Tendencia, Exclusivo)."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Formulario Crear / Editar */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-rose-50 text-maribel-700">
                <Tag className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-stone-900">
                {editingBadge ? 'Editar Etiqueta' : 'Nueva Etiqueta'}
              </h3>
            </div>
            {editingBadge && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-xs text-stone-400 hover:text-stone-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancelar</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <ControlledInput
              name="name"
              control={control}
              label="Nombre de la etiqueta"
              placeholder="Ej: Más Vendido, Nuevo, Edición Limitada"
              rules={{
                required: 'El nombre de la etiqueta es obligatorio',
                minLength: { value: 2, message: 'Mínimo 2 caracteres' },
              }}
            />

            <ControlledInput
              name="displayOrder"
              control={control}
              type="number"
              label="Orden de aparición"
              placeholder="1"
              helperText="Número más bajo aparece primero en el selector."
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              leftIcon={
                editingBadge ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )
              }
              className="w-full"
            >
              {editingBadge ? 'Guardar Cambios' : 'Crear Etiqueta'}
            </Button>
          </form>
        </div>

        {/* Listado de Etiquetas */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar etiqueta..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-maribel-700"
              />
            </div>
            <span className="text-xs text-stone-500 font-medium">
              {filtered.length} {filtered.length === 1 ? 'etiqueta' : 'etiquetas'}
            </span>
          </div>

          {isLoading && badges.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">
              Cargando etiquetas...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-xs text-stone-400">
              No se encontraron etiquetas de productos.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {filtered.map((badge) => (
                <div
                  key={badge.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-stone-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200/80 text-maribel-800 text-xs font-bold">
                      <Tag className="w-3 h-3" />
                      <span>{badge.name}</span>
                    </span>
                    <span className="text-[11px] text-stone-400 font-mono">
                      Orden: {badge.displayOrder}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <ToggleSwitch
                      checked={badge.isActive}
                      onChange={() => toggleBadgeActive(badge.id)}
                    />
                    <button
                      type="button"
                      onClick={() => handleStartEdit(badge)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-maribel-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Editar etiqueta"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBadgeToDelete(badge)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Eliminar etiqueta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(badgeToDelete)}
        onClose={() => setBadgeToDelete(null)}
        onConfirm={async () => {
          if (badgeToDelete) {
            await deleteBadge(badgeToDelete.id);
            setBadgeToDelete(null);
          }
        }}
        title="Eliminar etiqueta"
        description={`¿Seguro que deseas eliminar "${badgeToDelete?.name}"? Los productos que la tengan asignada quedarán sin etiqueta.`}
        confirmText="Eliminar"
      />
    </div>
  );
};
