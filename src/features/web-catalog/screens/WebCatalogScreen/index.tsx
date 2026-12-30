import React, { useState, useEffect } from 'react';
import { Sparkles, Gift, Layers, ExternalLink, Globe, Loader2 } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useTranslation } from '@/locale';
import { useWebCatalogStore } from '../../store/useWebCatalogStore';
import { IndividualProductsTab } from '../../components/IndividualProductsTab';
import { CombosCreatorTab } from '../../components/CombosCreatorTab';
import { SectionsManagerTab } from '../../components/SectionsManagerTab';

type CatalogTab = 'individual' | 'combos' | 'sections';

export const WebCatalogScreen: React.FC = () => {
  const { t } = useTranslation('webCatalog');
  const [activeTab, setActiveTab] = useState<CatalogTab>('individual');

  const products = useWebCatalogStore((state) => state.products);
  const combos = useWebCatalogStore((state) => state.combos);
  const sections = useWebCatalogStore((state) => state.sections);
  const isLoading = useWebCatalogStore((state) => state.isLoading);
  const fetchCatalogData = useWebCatalogStore((state) => state.fetchCatalogData);

  useEffect(() => {
    fetchCatalogData();
  }, [fetchCatalogData]);

  const publishedProductsCount = products.filter((p) => p.isWebVisible).length;
  const activeCombosCount = combos.filter((c) => c.isActive).length;
  const activeSectionsCount = sections.filter((s) => s.isActive).length;

  return (
    <div className="space-y-6">
      <Header
        title={t('header.title')}
        subtitle={t('header.subtitle')}
        action={
          <div className="flex items-center gap-3">
            {isLoading && (
              <div className="flex items-center gap-1.5 text-xs text-maribel-700 font-medium bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t('header.syncing')}</span>
              </div>
            )}
            <a
              href={
                import.meta.env.VITE_WEB_STORE_URL ||
                ''
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-maribel-700 text-white hover:bg-maribel-800 transition-colors shadow-xs"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t('header.viewStore')}</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          </div>
        }
      />

      {/* Tabs navigation */}
      <div className="flex items-center gap-1 border-b border-stone-200 overflow-x-auto no-scrollbar scroll-smooth -mx-1 px-1">
        <button
          type="button"
          onClick={() => setActiveTab('individual')}
          className={`relative shrink-0 whitespace-nowrap pb-3 px-3 sm:px-4 font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'individual'
              ? 'text-maribel-900 border-b-2 border-maribel-700 font-semibold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 text-maribel-700" />
          <span>{t('tabs.individual')}</span>
          <span
            className={`shrink-0 whitespace-nowrap text-[11px] sm:text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'individual'
                ? 'bg-maribel-100 text-maribel-800 font-semibold'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {t('tabs.individualCount', { count: publishedProductsCount })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('combos')}
          className={`relative shrink-0 whitespace-nowrap pb-3 px-3 sm:px-4 font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'combos'
              ? 'text-maribel-900 border-b-2 border-maribel-700 font-semibold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Gift className="w-4 h-4 shrink-0 text-maribel-700" />
          <span>{t('tabs.combos')}</span>
          <span
            className={`shrink-0 whitespace-nowrap text-[11px] sm:text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'combos'
                ? 'bg-rose-100 text-maribel-800 font-semibold'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {t('tabs.combosCount', { count: activeCombosCount })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sections')}
          className={`relative shrink-0 whitespace-nowrap pb-3 px-3 sm:px-4 font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'sections'
              ? 'text-maribel-900 border-b-2 border-maribel-700 font-semibold'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0 text-maribel-700" />
          <span>{t('tabs.sections')}</span>
          <span
            className={`shrink-0 whitespace-nowrap text-[11px] sm:text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'sections'
                ? 'bg-rose-100 text-maribel-800 font-semibold'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {t('tabs.sectionsCount', { count: activeSectionsCount })}
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'individual' ? (
          <IndividualProductsTab />
        ) : activeTab === 'combos' ? (
          <CombosCreatorTab />
        ) : (
          <SectionsManagerTab />
        )}
      </div>
    </div>
  );
};

export default WebCatalogScreen;
