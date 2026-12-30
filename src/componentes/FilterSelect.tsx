import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface FilterSelectOption {
  value: string;
  label: string;
  description?: string;
  dotClassName?: string;
}

export interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
  placeholder: string;
  icon?: React.ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  clearable?: boolean;
  className?: string;
  menuClassName?: string;
  ariaLabel?: string;
}

export const FilterSelect: React.FC<FilterSelectProps> = ({
  value,
  onChange,
  options,
  placeholder,
  icon,
  searchable,
  searchPlaceholder = 'Buscar...',
  clearable = true,
  className = '',
  menuClassName = '',
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const shouldShowSearch = searchable ?? options.length > 5;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const hasSelection = value !== '' && selectedOption !== null;

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const term = searchTerm.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(term) ||
        (opt.description && opt.description.toLowerCase().includes(term)),
    );
  }, [options, searchTerm]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    if (shouldShowSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, shouldShowSearch]);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel ?? placeholder}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer select-none ${
          isOpen
            ? 'border-maribel-700 ring-2 ring-maribel-700/10 bg-white text-stone-900 shadow-xs'
            : hasSelection
              ? 'border-maribel-300 bg-rose-50/60 text-maribel-900 hover:bg-rose-50'
              : 'border-stone-200 bg-stone-50/80 text-stone-700 hover:bg-white hover:border-stone-300'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <span
              className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                hasSelection
                  ? 'bg-maribel-700 text-white'
                  : 'bg-stone-200/70 text-stone-500'
              }`}
            >
              {icon}
            </span>
          )}
          {selectedOption?.dotClassName && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${selectedOption.dotClassName}`}
            />
          )}
          <span
            className={`truncate ${
              hasSelection ? 'font-semibold text-maribel-900' : 'font-medium text-stone-700'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {clearable && hasSelection && (
            <span
              role="button"
              tabIndex={0}
              title="Limpiar filtro"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="p-0.5 rounded-md text-maribel-700 hover:bg-rose-200/60 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-maribel-700' : ''
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute z-50 left-0 top-full mt-1.5 min-w-[220px] w-full bg-white rounded-2xl shadow-xl border border-stone-200/90 overflow-hidden ${menuClassName}`}
        >
          {shouldShowSearch && (
            <div className="p-2 border-b border-stone-100 bg-stone-50/70">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full bg-white border border-stone-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-stone-800 placeholder:text-stone-400 outline-none focus:border-maribel-600 focus:ring-1 focus:ring-maribel-600/20"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {/* Opción "Todos" / Placeholder */}
            <button
              type="button"
              role="option"
              aria-selected={!hasSelection}
              onClick={() => handleSelect('')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                !hasSelection
                  ? 'bg-rose-50/90 text-maribel-800 font-semibold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900 font-medium'
              }`}
            >
              <span className="truncate">{placeholder}</span>
              {!hasSelection && (
                <Check className="w-3.5 h-3.5 text-maribel-700 shrink-0" />
              )}
            </button>

            <div className="my-1 border-t border-stone-100" />

            {filteredOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-rose-50/90 text-maribel-800 font-semibold'
                      : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {opt.dotClassName && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${opt.dotClassName}`}
                      />
                    )}
                    <div className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="block text-[10px] text-stone-400 truncate">
                          {opt.description}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-maribel-700 shrink-0" />
                  )}
                </button>
              );
            })}

            {filteredOptions.length === 0 && (
              <div className="py-5 px-3 text-center text-xs text-stone-400">
                Sin coincidencias
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
