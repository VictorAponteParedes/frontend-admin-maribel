import React, { useState } from 'react';
import {
  Plus,
  Layers,
  Pencil,
  Trash2,
  Ban,
  Sparkles,
  Flame,
  Tag,
  Percent,
  Gift,
  Baby,
  Star,
  Heart,
  Info,
  Globe,
  Home,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { ToggleSwitch } from '@/componentes/ToggleSwitch';
import { useWebCatalogStore } from '../store/useWebCatalogStore';
import {
  WebSection,
  WebSectionIcon,
  WebSectionPayload,
} from '../types/webCatalog.types';
import { SectionModal } from './SectionModal';

const ICON_MAP: Record<WebSectionIcon, React.FC<{ className?: string }>> = {
  none: Ban,
  sparkles: Sparkles,
  flame: Flame,
  tag: Tag,
  percent: Percent,
  gift: Gift,
  baby: Baby,
  star: Star,
  heart: Heart,
};

const FILTER_MODE_LABELS: Record<WebSection['filterMode'], string> = {
  MANUAL: 'Selección manual',
  CATEGORY: 'Por categoría',
  DISCOUNT: 'Ofertas / Remates',
};

export const SectionsManagerTab: React.FC = () => {
  const sections = useWebCatalogStore((state) => state.sections);
  const products = useWebCatalogStore((state) => state.products);
  const createSection = useWebCatalogStore((state) => state.createSection);
  const updateSection = useWebCatalogStore((state) => state.updateSection);
  const toggleSectionActive = useWebCatalogStore(
    (state) => state.toggleSectionActive
  );
  const deleteSection = useWebCatalogStore((state) => state.deleteSection);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<WebSection | null>(null);

  const activeHeaderSectionsCount = sections.filter(
    (s) => s.isActive && s.showInHeader
  ).length;

  const handleOpenCreate = () => {
    setEditingSection(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (section: WebSection) => {
    setEditingSection(section);
    setIsModalOpen(true);
  };

  const handleSave = async (
    payload: WebSectionPayload,
    sectionId?: string
  ): Promise<WebSection | null> => {
    if (sectionId) {
      return await updateSection(sectionId, payload);
    }
    return await createSection(payload);
  };

  const handleDelete = async (section: WebSection) => {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar la sección "${section.title}"?`
    );
    if (!confirmed) return;
    await deleteSection(section.id);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-maribel-700" />
            <span>Secciones Personalizadas de la Web</span>
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Crea secciones como <strong>Remates</strong>, <strong>Niños</strong> o campañas especiales para mostrar en el Header y la Portada.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleOpenCreate}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Crear Sección
        </Button>
      </div>

      {/* Header overflow notice */}
      {activeHeaderSectionsCount > 2 && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Tienes <strong>{activeHeaderSectionsCount} secciones activas</strong> en el Header. Si superan el ancho de la pantalla, la barra activará desplazamiento suave automático y scroll táctil para que nunca se solapen.
          </span>
        </div>
      )}

      {/* Sections Grid */}
      {sections.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-stone-300 py-14 px-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-maribel-700 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-base font-bold text-stone-900">
            Aún no has creado secciones personalizadas
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Puedes crear una sección de <strong>Remates</strong> para liquidar mercadería o una de <strong>Perfumes para Niños</strong> con un par de clics.
          </p>
          <div className="pt-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleOpenCreate}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Crear mi primera sección
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sections.map((section) => {
            const IconComponent = ICON_MAP[section.icon] || Sparkles;
            return (
              <div
                key={section.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 transition-all ${
                  section.isActive
                    ? 'border-stone-200/90'
                    : 'border-stone-200/60 opacity-75'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-rose-50 text-maribel-700 flex items-center justify-center shrink-0">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        {section.kicker && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block truncate">
                            {section.kicker}
                          </span>
                        )}
                        <h3 className="font-serif font-bold text-base text-stone-900 truncate">
                          {section.title}
                        </h3>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={section.isActive}
                      onChange={() => toggleSectionActive(section.id)}
                      size="sm"
                      activeColor="bg-emerald-600"
                      ariaLabel={`Activar o pausar ${section.title}`}
                    />
                  </div>

                  {section.subtitle && (
                    <p className="text-xs text-stone-500 line-clamp-2">
                      {section.subtitle}
                    </p>
                  )}

                  {/* Metadata Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {FILTER_MODE_LABELS[section.filterMode]}
                      {section.filterMode === 'CATEGORY' && section.categoryName
                        ? `: ${section.categoryName}`
                        : ''}
                    </span>

                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-maribel-800">
                      {section.productsCount}{' '}
                      {section.productsCount === 1 ? 'producto' : 'productos'}
                    </span>

                    {section.showInHeader && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        <Globe className="w-3 h-3" />
                        Header
                      </span>
                    )}

                    {section.showInHome && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70">
                        <Home className="w-3 h-3" />
                        Portada
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[11px] text-stone-400 font-mono truncate max-w-[160px]">
                    /seccion/{section.slug}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(section)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(section)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Eliminar sección"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <SectionModal
        isOpen={isModalOpen}
        section={editingSection}
        products={products}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
};

export default SectionsManagerTab;
