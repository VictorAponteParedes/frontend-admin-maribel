import React from 'react';
import { Sparkles } from 'lucide-react';

interface EditWebProductDescriptionSectionProps {
  descriptionTitle: string;
  description: string;
  onDescriptionTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export const EditWebProductDescriptionSection: React.FC<
  EditWebProductDescriptionSectionProps
> = ({
  descriptionTitle,
  description,
  onDescriptionTitleChange,
  onDescriptionChange,
}) => {
  return (
    <div className="space-y-3 p-4 rounded-xl bg-stone-50/80 border border-stone-200/80">
      <div className="flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-amber-500" />
        <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
          Descripción en la Tienda Web
        </h4>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1">
          Título
        </label>
        <input
          type="text"
          value={descriptionTitle}
          onChange={(e) => onDescriptionTitleChange(e.target.value)}
          placeholder="Ej: Pirámide Olfativa & Fijación, Descripción, Notas..."
          className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-maribel-600/20 focus:border-maribel-700"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1">
          Descripción
        </label>
        <textarea
          rows={6}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Escribe libremente la descripción, notas olfativas, ocasión de uso o detalles del producto..."
          className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-maribel-600/20 focus:border-maribel-700 resize-y"
        />
      </div>
    </div>
  );
};
