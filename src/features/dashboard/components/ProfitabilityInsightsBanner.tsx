import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  AlertTriangle,
  Coins,
  ArrowUpRight,
  PackageOpen,
} from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Product } from '@/features/products/types/product.types';

export interface ProfitabilityInsightsBannerProps {
  initialProducts?: Product[];
}

export const ProfitabilityInsightsBanner: React.FC<ProfitabilityInsightsBannerProps> = ({
  initialProducts,
}) => {
  const navigate = useNavigate();
  const { products: storeProducts } = useInventoryStore();

  const products = initialProducts || storeProducts;

  const insights = useMemo(() => {
    if (!products || products.length === 0) return null;

    // Mapear métricas de cada producto
    const items = products.map((p) => {
      const cost = p.costPrice || 0;
      const price = p.price || 0;
      const profit = p.profit || (price > cost ? price - cost : 0);
      const marginPercent =
        p.marginPercent ?? (price > 0 && cost > 0 ? Math.round((profit / price) * 100) : 0);
      const stock = p.stock || 0;
      const totalCostValue = stock * cost;

      return {
        ...p,
        costPrice: cost,
        price,
        profit,
        marginPercent,
        stock,
        totalCostValue,
      };
    });

    // 1. Producto con mayor margen de ganancia (%)
    const validProfitItems = items.filter((p) => p.price > 0 && p.costPrice > 0 && p.profit > 0);
    const topMarginProduct =
      validProfitItems.length > 0
        ? [...validProfitItems].sort((a, b) => b.marginPercent - a.marginPercent)[0]
        : null;

    // 2. Producto con menor margen o en riesgo (menor % o margen <= 20% o precio 0)
    const sortedByLowestMargin = [...items].sort((a, b) => a.marginPercent - b.marginPercent);
    const criticalProduct =
      sortedByLowestMargin.length > 0 && sortedByLowestMargin[0].marginPercent <= 25
        ? sortedByLowestMargin[0]
        : null;

    // 3. Producto con mayor capital inmovilizado en stock
    const sortedByCapital = [...items].sort((a, b) => b.totalCostValue - a.totalCostValue);
    const highestCapitalProduct =
      sortedByCapital.length > 0 && sortedByCapital[0].totalCostValue > 0
        ? sortedByCapital[0]
        : null;

    // 4. Margen promedio global del catálogo
    const averageMargin =
      validProfitItems.length > 0
        ? Math.round(
            validProfitItems.reduce((acc, curr) => acc + curr.marginPercent, 0) /
              validProfitItems.length,
          )
        : 0;

    return {
      topMarginProduct,
      criticalProduct,
      highestCapitalProduct,
      averageMargin,
    };
  }, [products]);

  if (!insights || !insights.topMarginProduct) {
    return null;
  }

  const { topMarginProduct, criticalProduct, highestCapitalProduct, averageMargin } = insights;

  return (
    <div className="bg-gradient-to-br from-stone-900 via-stone-900 to-stone-950 text-white rounded-3xl p-6 sm:p-7 border border-stone-800 shadow-xl overflow-hidden relative">
      {/* Luz decorativa de fondo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabecera del Asesor */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-stone-950">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-stone-100">
              Insights Financieros & Consejos de Compra
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Análisis automático de costos ponderados y rentabilidad para optimizar tus decisiones de compra
            </p>
          </div>
        </div>

        {averageMargin > 0 && (
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-stone-800/80 border border-stone-700/80 text-xs self-start sm:self-auto">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-stone-300">Margen Promedio Global:</span>
            <span className="font-bold font-mono text-emerald-400">{averageMargin}%</span>
          </div>
        )}
      </div>

      {/* Grid de las 3 Tarjetas de Consejos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
        {/* 1. DÓNDE REINVERTIR */}
        {topMarginProduct && (
          <div
            onClick={() => navigate(`/products/${topMarginProduct.id}`)}
            className="group cursor-pointer bg-stone-800/60 hover:bg-stone-800/90 transition-all duration-200 rounded-2xl p-4 border border-emerald-500/30 hover:border-emerald-500/60 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Dónde Reinvertir
                </span>
                <ArrowUpRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <h4 className="font-semibold text-stone-100 text-sm line-clamp-1 group-hover:text-emerald-300 transition-colors">
                {topMarginProduct.name}
              </h4>
              <p className="text-[11px] text-stone-400 mt-0.5">{topMarginProduct.brand}</p>

              <div className="mt-3 flex items-baseline space-x-2">
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {topMarginProduct.marginPercent}%
                </span>
                <span className="text-xs font-mono text-emerald-300/80">
                  (+{formatCurrency(topMarginProduct.profit)} por frasco)
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-stone-700/60 text-[11px] text-stone-300 leading-relaxed">
              <span className="font-bold text-emerald-400">Consejo: </span>
              Es tu perfume con mayor retorno. Priorizá reponer este lote con tu proveedor y
              destacalo en la tienda online para maximizar ganancias.
            </div>
          </div>
        )}

        {/* 2. ATENCIÓN CON EL MARGEN */}
        {criticalProduct && (
          <div
            onClick={() => navigate(`/products/${criticalProduct.id}`)}
            className="group cursor-pointer bg-stone-800/60 hover:bg-stone-800/90 transition-all duration-200 rounded-2xl p-4 border border-amber-500/30 hover:border-amber-500/60 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Margen a Revisar
                </span>
                <ArrowUpRight className="w-4 h-4 text-stone-500 group-hover:text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <h4 className="font-semibold text-stone-100 text-sm line-clamp-1 group-hover:text-amber-300 transition-colors">
                {criticalProduct.name}
              </h4>
              <p className="text-[11px] text-stone-400 mt-0.5">{criticalProduct.brand}</p>

              <div className="mt-3 flex items-baseline space-x-2">
                <span className="text-xl font-bold font-mono text-amber-400">
                  {criticalProduct.marginPercent}%
                </span>
                <span className="text-xs text-stone-400 font-mono">
                  {criticalProduct.price > 0
                    ? `Venta: ${formatCurrency(criticalProduct.price)}`
                    : 'Sin precio venta fijado'}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-stone-700/60 text-[11px] text-stone-300 leading-relaxed">
              <span className="font-bold text-amber-400">Consejo: </span>
              Margen insuficiente frente al costo. Te sugerimos aumentar el precio de venta o
              renegociar con el proveedor antes de volver a comprar.
            </div>
          </div>
        )}

        {/* 3. CAPITAL INMOVILIZADO */}
        {highestCapitalProduct && (
          <div
            onClick={() => navigate(`/products/${highestCapitalProduct.id}`)}
            className="group cursor-pointer bg-stone-800/60 hover:bg-stone-800/90 transition-all duration-200 rounded-2xl p-4 border border-sky-500/30 hover:border-sky-500/60 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  <PackageOpen className="w-3 h-3 mr-1" />
                  Capital Inmovilizado
                </span>
                <ArrowUpRight className="w-4 h-4 text-stone-500 group-hover:text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <h4 className="font-semibold text-stone-100 text-sm line-clamp-1 group-hover:text-sky-300 transition-colors">
                {highestCapitalProduct.name}
              </h4>
              <p className="text-[11px] text-stone-400 mt-0.5">{highestCapitalProduct.brand}</p>

              <div className="mt-3 flex items-baseline space-x-2">
                <span className="text-xl font-bold font-mono text-sky-300">
                  {formatCurrency(highestCapitalProduct.totalCostValue)}
                </span>
                <span className="text-xs text-stone-400 font-mono">
                  ({highestCapitalProduct.stock} uds.)
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-stone-700/60 text-[11px] text-stone-300 leading-relaxed">
              <span className="font-bold text-sky-400">Consejo: </span>
              Es tu mayor inversión parada en estantería. Incentivá su rotación (por ejemplo
              agrupándolo en un combo o promoción) antes de ordenar nuevo stock.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
