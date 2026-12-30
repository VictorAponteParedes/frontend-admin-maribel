import React from 'react';
import { Header } from '@/components/layout/Header';
import { MetricCard } from '@/features/dashboard/components/MetricCard';
import { RevenueEvolutionChart } from '@/features/dashboard/components/RevenueEvolutionChart';
import { BrandSalesChart } from '@/features/dashboard/components/BrandSalesChart';
import { ProfitabilityReportTable } from '@/features/dashboard/components/ProfitabilityReportTable';
import { ProfitabilityInsightsBanner } from '@/features/dashboard/components/ProfitabilityInsightsBanner';
import { useDashboardAnalytics } from '@/features/dashboard/hooks/useDashboardAnalytics';
import { useSettingsStore } from '@/features/settings/store/useSettingsStore';
import { useTranslation } from '@/locale';

export const DashboardScreen: React.FC = () => {
  const { t } = useTranslation('dashboard');
  const { metrics, revenueEvolution, brandSales } = useDashboardAnalytics();
  const tradeName = useSettingsStore((state) => state.settings.tradeName);

  return (
    <div className="space-y-6">
      <Header
        title={t('title')}
        subtitle={tradeName ? `Gestión general de ${tradeName}` : t('subtitle')}
      />

      {/* Top Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      {/* Analytics Charts: Revenue Evolution & Brand Sales */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueEvolutionChart data={revenueEvolution} />
        </div>
        <div className="lg:col-span-1">
          <BrandSalesChart data={brandSales} />
        </div>
      </section>

      {/* Insights Financieros & Consejos Estratégicos */}
      <section>
        <ProfitabilityInsightsBanner />
      </section>

      {/* Reporte Global de Rentabilidad y Márgenes */}
      <section>
        <ProfitabilityReportTable />
      </section>
    </div>
  );
};
