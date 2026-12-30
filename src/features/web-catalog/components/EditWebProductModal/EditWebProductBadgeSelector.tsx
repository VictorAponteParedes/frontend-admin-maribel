import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, ChevronDown, Check, Loader2, Search, X, Tag } from 'lucide-react';
import { useTranslation } from '@/locale';
import { useProductBadgesStore } from '@/features/categories/store/useProductBadgesStore';
import { WebBadge } from '../../types/webCatalog.types';

interface EditWebProductBadgeSelectorProps {
  webBadge: WebBadge;
  onBadgeChange: (badge: WebBadge) => void;
}

export const EditWebProductBadgeSelector: React.FC<EditWebProductBadgeSelectorProps> = ({
  webBadge,
  onBadgeChange,
}) => {
  const { t } = useTranslation('webCatalog');
  const badges = useProductBadgesStore((state) => state.badges);
  const isLoading = useProductBadgesStore((state) => state.isLoading);
  const fetchBadges = useProductBadgesStore((state) => state.fetchBadges);

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const activeBadgeNames = badges
    .filter((b) => b.isActive)
    .map((b) => b.name);

  // Si el producto tiene un badge asignado que fue desactivado o renombrado, mantenerlo visible
  const allOptions =
    webBadge &&
    webBadge !== 'Ninguno' &&
    !activeBadgeNames.includes(webBadge)
      ? [webBadge, ...activeBadgeNames]
      : activeBadgeNames;

  const filteredOptions = allOptions.filter((name) => {
    if (!searchTerm.trim()) return true;
    return name.toLowerCase().includes(searchTerm.trim().toLowerCase());
  });

  const currentValue = webBadge || 'Ninguno';
  const hasSelectedBadge = Boolean(currentValue && currentValue !== 'Ninguno');

  const handleSelect = (badgeName: string) => {
    onBadgeChange(badgeName);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div ref={dropdownRef} className="relative">
      <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
        <Tag className="w-3.5 h-3.5 text-amber-600" />
        <span>{t('editProductModal.badge.label')}</span>
      </label>

      {/* Trigger custom */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs transition-all text-left cursor-pointer ${
          isOpen
            ? 'border-maribel-700 ring-2 ring-maribel-700/10 bg-white shadow-xs'
            : hasSelectedBadge
              ? 'border-amber-300 bg-amber-50/70 text-amber-950'
              : 'border-stone-200 bg-stone-50/70 hover:bg-white hover:border-stone-300 text-stone-600'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              hasSelectedBadge
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'bg-stone-200/70 text-stone-500'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
          </div>
          <span className={`truncate block ${hasSelectedBadge ? 'font-bold' : 'font-medium'}`}>
            {hasSelectedBadge
              ? currentValue
              : t('editProductModal.badge.options.Ninguno')}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasSelectedBadge && (
            <span
              role="button"
              tabIndex={0}
              title="Quitar etiqueta"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('Ninguno');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSelect('Ninguno');
                }
              }}
              className="p-0.5 rounded-md text-amber-700/70 hover:text-amber-950 hover:bg-amber-200/60 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-maribel-700' : ''
            }`}
          />
        </div>
      </button>

      {/* Menú desplegable */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 bg-white border border-stone-200/90 rounded-2xl shadow-xl shadow-stone-900/10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {allOptions.length > 4 && (
            <div className="p-2 border-b border-stone-100 bg-stone-50/70">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar etiqueta..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg outline-none focus:border-maribel-700"
                />
              </div>
            </div>
          )}

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
            {/* Opción Ninguno */}
            <button
              type="button"
              onClick={() => handleSelect('Ninguno')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                !hasSelectedBadge
                  ? 'bg-stone-100 text-stone-900 font-bold'
                  : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800 font-medium'
              }`}
            >
              <span>{t('editProductModal.badge.options.Ninguno')}</span>
              {!hasSelectedBadge && <Check className="w-3.5 h-3.5 text-stone-700" />}
            </button>

            {filteredOptions.length > 0 && (
              <div className="my-1 border-t border-stone-100" />
            )}

            {filteredOptions.map((badgeName) => {
              const isSelected = currentValue === badgeName;
              return (
                <button
                  key={badgeName}
                  type="button"
                  onClick={() => handleSelect(badgeName)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50 text-amber-950 font-bold'
                      : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Sparkles
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-amber-500' : 'text-stone-400'
                      }`}
                    />
                    <span className="truncate">{badgeName}</span>
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                </button>
              );
            })}

            {filteredOptions.length === 0 && (
              <p className="text-[11px] text-stone-400 text-center py-3">
                No hay etiquetas disponibles.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
