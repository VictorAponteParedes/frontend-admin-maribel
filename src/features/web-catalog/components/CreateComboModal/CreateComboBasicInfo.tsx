import React, { useState } from 'react';
import { Plus, Tag, X } from 'lucide-react';
import { useTranslation } from '@/locale';

interface CreateComboBasicInfoProps {
  title: string;
  onTitleChange: (value: string) => void;
  kicker: string;
  onKickerChange: (value: string) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
}

export const CreateComboBasicInfo: React.FC<CreateComboBasicInfoProps> = ({
  title,
  onTitleChange,
  kicker,
  onKickerChange,
  description,
  onDescriptionChange,
  tags,
  onAddTag,
  onRemoveTag,
}) => {
  const { t } = useTranslation('webCatalog');
  const [tagInput, setTagInput] = useState('');
  const suggestions = [
    t('comboModal.basicInfo.suggestions.boutique'),
    t('comboModal.basicInfo.suggestions.special'),
    t('comboModal.basicInfo.suggestions.luxe'),
  ];

  const submitTag = () => {
    if (!tagInput.trim()) return;
    onAddTag(tagInput);
    setTagInput('');
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
          {t('comboModal.basicInfo.nameLabel')}
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t('comboModal.basicInfo.namePlaceholder')}
          className="w-full bg-stone-50/80 border border-stone-200 rounded-xl px-4 py-2.5 text-sm text-stone-900 outline-none focus:bg-white focus:border-maribel-700 focus:ring-2 focus:ring-maribel-700/10 transition-all shadow-xs"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
          {t('comboModal.basicInfo.kickerLabel')}
        </label>
        <input
          type="text"
          value={kicker}
          onChange={(e) => onKickerChange(e.target.value)}
          placeholder={t('comboModal.basicInfo.kickerPlaceholder')}
          className="w-full bg-stone-50/80 border border-stone-200 rounded-xl px-4 py-2.5 text-sm text-stone-900 outline-none focus:bg-white focus:border-maribel-700 focus:ring-2 focus:ring-maribel-700/10 transition-all shadow-xs"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {suggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => onKickerChange(sug)}
              className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors font-medium cursor-pointer"
            >
              {sug}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
          {t('comboModal.basicInfo.descriptionLabel')}
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder={t('comboModal.basicInfo.descriptionPlaceholder')}
          className="w-full bg-stone-50/80 border border-stone-200 rounded-xl px-4 py-2 text-xs sm:text-sm text-stone-900 outline-none focus:bg-white focus:border-maribel-700 focus:ring-2 focus:ring-maribel-700/10 transition-all shadow-xs resize-none"
        />
      </div>

      {/* Etiquetas / Filtros Web del Combo */}
      <div>
        <label className="block text-xs font-bold text-stone-700 mb-1.5 uppercase tracking-wide">
          Etiquetas de filtro en Web (Opcional)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submitTag();
              }
            }}
            placeholder="Ej: Para Ella, Día de la Madre, Árabes..."
            className="flex-1 bg-stone-50/80 border border-stone-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-stone-900 outline-none focus:bg-white focus:border-maribel-700 focus:ring-2 focus:ring-maribel-700/10 transition-all shadow-xs"
          />
          <button
            type="button"
            onClick={submitTag}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar</span>
          </button>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-maribel-800 text-xs font-semibold"
              >
                <Tag className="w-3 h-3" />
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => onRemoveTag(tag)}
                  className="text-maribel-700 hover:text-rose-900 cursor-pointer"
                  aria-label={`Quitar etiqueta ${tag}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
