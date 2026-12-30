import { useEffect, useMemo, useState } from 'react';
import { useSalesStore } from '@/store/useSalesStore';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useSettingsStore } from '@/features/settings/store/useSettingsStore';
import { formatCurrency } from '@/utils/formatters';
import {
  BrandSaleShare,
  DashboardMetric,
  RevenueEvolutionData,
  RevenuePoint,
} from '@/features/dashboard/types/dashboard.types';

const BRAND_COLORS = ['#880E2B', '#A20D32', '#C97B8A', '#DEC0B9', '#D4D4D8'];

const MONTH_SHORT_ES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

const MONTH_KEYS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
];

const DAY_NAMES_ES = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado',
];

const DAY_KEYS = [
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
];

function parseSaleDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (trimmed.includes('/')) {
    const parts = trimmed.split('/').map((n) => parseInt(n, 10));
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const [day, month, year] = parts;
      return new Date(year, month - 1, day);
    }
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const useDashboardAnalytics = () => {
  const sales = useSalesStore((state) => state.sales);
  const fetchSales = useSalesStore((state) => state.fetchSales);
  const fetchMetrics = useSalesStore((state) => state.fetchMetrics);

  const products = useInventoryStore((state) => state.products);
  const fetchProducts = useInventoryStore((state) => state.fetchProducts);

  const lowStockThreshold = useSettingsStore(
    (state) => state.settings.lowStockThreshold
  );
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');

  useEffect(() => {
    Promise.allSettled([
      fetchSales({ limit: 500 }),
      fetchMetrics(),
      fetchProducts(),
      fetchSettings(),
    ]).then(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('es-PY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastSyncedAt(`Actualizado a las ${timeStr}`);
    });
  }, [fetchSales, fetchMetrics, fetchProducts, fetchSettings]);

  const confirmedSales = useMemo(
    () => sales.filter((s) => s.status === 'CONFIRMED'),
    [sales]
  );

  // 1. Métricas reales de las 4 tarjetas superiores
  const metrics = useMemo<DashboardMetric[]>(() => {
    const now = new Date();
    const todayKey = getDateKey(now);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevMonth = prevMonthDate.getMonth();
    const prevMonthYear = prevMonthDate.getFullYear();

    let monthlyAmount = 0;
    let monthlyCount = 0;
    let prevMonthAmount = 0;
    let todayCount = 0;
    let todayAmount = 0;

    confirmedSales.forEach((sale) => {
      const parsed = parseSaleDate(sale.date);
      if (!parsed) return;

      const amount = Number(sale.total || 0);
      if (
        parsed.getMonth() === currentMonth &&
        parsed.getFullYear() === currentYear
      ) {
        monthlyAmount += amount;
        monthlyCount += 1;
      } else if (
        parsed.getMonth() === prevMonth &&
        parsed.getFullYear() === prevMonthYear
      ) {
        prevMonthAmount += amount;
      }

      if (getDateKey(parsed) === todayKey) {
        todayCount += 1;
        todayAmount += amount;
      }
    });

    let monthlyChange = `${monthlyCount} ${monthlyCount === 1 ? 'venta' : 'ventas'}`;
    let isMonthlyPositive = monthlyAmount > 0;
    if (prevMonthAmount > 0) {
      const diffPct = Math.round(
        ((monthlyAmount - prevMonthAmount) / prevMonthAmount) * 100
      );
      monthlyChange = `${diffPct >= 0 ? '+' : ''}${diffPct}%`;
      isMonthlyPositive = diffPct >= 0;
    }

    const totalProducts = products.length;
    const publishedCount = products.filter((p) => p.isWebVisible).length;
    const lowStockCount = products.filter(
      (p) => p.stock <= lowStockThreshold
    ).length;

    return [
      {
        id: 'monthly-sales',
        titleKey: 'monthlySales',
        value: formatCurrency(monthlyAmount),
        change: monthlyChange,
        isPositive: isMonthlyPositive,
      },
      {
        id: 'active-orders',
        titleKey: 'activeOrders',
        value: String(todayCount),
        change: formatCurrency(todayAmount),
        isPositive: todayCount > 0,
      },
      {
        id: 'total-products',
        titleKey: 'totalProducts',
        value: String(totalProducts),
        change: `${publishedCount} en web`,
        isPositive: true,
      },
      {
        id: 'low-stock',
        titleKey: 'lowStock',
        value: String(lowStockCount),
        change: `≤ ${lowStockThreshold} uds`,
        isPositive: lowStockCount === 0,
      },
    ];
  }, [confirmedSales, products, lowStockThreshold]);

  // 2. Distribución real de ventas por marca
  const brandSales = useMemo<BrandSaleShare[]>(() => {
    const brandMap = new Map<string, number>();

    confirmedSales.forEach((sale) => {
      sale.items.forEach((item) => {
        const brandName = (item.brand || 'Otras Marcas').trim();
        brandMap.set(
          brandName,
          (brandMap.get(brandName) || 0) + Number(item.subtotal || 0)
        );
      });
    });

    const sorted = Array.from(brandMap.entries()).sort((a, b) => b[1] - a[1]);
    const totalRevenue = sorted.reduce((acc, [, val]) => acc + val, 0);

    if (sorted.length === 0) {
      return [];
    }

    const topEntries = sorted.slice(0, 4);
    const othersTotal = sorted
      .slice(4)
      .reduce((acc, [, val]) => acc + val, 0);

    if (othersTotal > 0) {
      topEntries.push(['Otras Marcas', othersTotal]);
    }

    return topEntries.map(([brand, amount], idx) => ({
      id: brand.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      brand,
      amount,
      percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0,
      color: BRAND_COLORS[idx % BRAND_COLORS.length],
    }));
  }, [confirmedSales]);

  // 3. Evolución real de ingresos (últimos 7 días vs 7 días anteriores)
  const revenueEvolution = useMemo<RevenueEvolutionData>(() => {
    const totalsByDay = new Map<string, number>();

    confirmedSales.forEach((sale) => {
      const parsed = parseSaleDate(sale.date);
      if (!parsed) return;
      const key = getDateKey(parsed);
      totalsByDay.set(key, (totalsByDay.get(key) || 0) + Number(sale.total || 0));
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const points: RevenuePoint[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);

      const prevD = new Date(d);
      prevD.setDate(d.getDate() - 7);

      const current = totalsByDay.get(getDateKey(d)) || 0;
      const previous = totalsByDay.get(getDateKey(prevD)) || 0;

      const dayNum = String(d.getDate()).padStart(2, '0');
      const monthShort = MONTH_SHORT_ES[d.getMonth()];
      const dayName = DAY_NAMES_ES[d.getDay()];

      let changePercent = '0%';
      if (previous > 0) {
        const pct = Math.round(((current - previous) / previous) * 100);
        changePercent = `${pct >= 0 ? '+' : ''}${pct}%`;
      } else if (current > 0) {
        changePercent = '+100%';
      }

      points.push({
        id: getDateKey(d),
        dayLabel: `${dayNum} ${monthShort}`,
        fullDate: `${dayName}, ${dayNum} ${monthShort}`,
        dayNumber: dayNum,
        monthKey: MONTH_KEYS[d.getMonth()],
        dayKey: DAY_KEYS[d.getDay()],
        changePercent,
        current,
        previous,
        changeVsAvg: `${changePercent} vs semana anterior`,
      });
    }

    let peakIndex = 0;
    points.forEach((pt, idx) => {
      if (pt.current > points[peakIndex].current) {
        peakIndex = idx;
      }
    });

    if (points[peakIndex] && points[peakIndex].current > 0) {
      points[peakIndex] = { ...points[peakIndex], isPeak: true };
    }

    const peak = points[peakIndex];
    const peakDate = new Date(today);
    peakDate.setDate(today.getDate() - (6 - peakIndex));

    return {
      currencyBadge: 'PYG (Gs.)',
      lastUpdatedText: lastSyncedAt,
      points,
      peakDay: {
        dayName: DAY_NAMES_ES[peakDate.getDay()],
        dayKey: DAY_KEYS[peakDate.getDay()],
        amount: peak?.current || 0,
        topBrand: peak && peak.current > 0 ? (brandSales[0]?.brand || '') : '',
      },
    };
  }, [confirmedSales, brandSales, lastSyncedAt]);

  return {
    metrics,
    brandSales,
    revenueEvolution,
  };
};
