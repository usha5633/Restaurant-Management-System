import React, { useState } from 'react';
import type { SalesPoint } from '../types';
import { formatCurrency } from '../utils/format';

interface SalesChartProps {
  daily: SalesPoint[];
  weekly: SalesPoint[];
  monthly: SalesPoint[];
}

export const SalesChart: React.FC<SalesChartProps> = ({ daily, weekly, monthly }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const series = period === 'daily' ? daily : period === 'weekly' ? weekly : monthly;
  const maxRevenue = Math.max(...series.map((s) => s.revenue), 100);
  const totalPeriodRevenue = series.reduce((sum, s) => sum + s.revenue, 0);
  const totalPeriodOrders = series.reduce((sum, s) => sum + s.orders, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Revenue & Order Analytics</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Period Total: <span className="font-semibold text-orange-600">{formatCurrency(totalPeriodRevenue)}</span> ({totalPeriodOrders} orders)
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-orange-50 p-1 border border-orange-100 self-start">
          {(['daily', 'weekly', 'monthly'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setPeriod(tab);
                setHoveredIndex(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                period === tab
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-orange-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Bar & Revenue Chart */}
      <div className="relative pt-6">
        <div className="grid gap-3 items-end h-56 border-b border-slate-100 pb-2" style={{ gridTemplateColumns: `repeat(${Math.max(series.length, 1)}, minmax(0, 1fr))` }}>
          {series.map((point, idx) => {
            const heightPct = maxRevenue > 0 ? Math.max((point.revenue / maxRevenue) * 100, point.revenue > 0 ? 8 : 2) : 2;
            const isHovered = hoveredIndex === idx;
            return (
              <div
                key={point.label}
                className="flex flex-col items-center justify-end h-full relative group cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {isHovered && (
                  <div className="absolute -top-12 z-10 bg-slate-900 text-white text-[11px] rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap pointer-events-none">
                    <div className="font-bold">{formatCurrency(point.revenue)}</div>
                    <div className="text-orange-300">{point.orders} order(s)</div>
                  </div>
                )}
                <div className="w-full max-w-[44px] h-full flex items-end justify-center">
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      point.revenue > 0
                        ? isHovered
                          ? 'bg-orange-600 shadow-md shadow-orange-200'
                          : 'bg-gradient-to-t from-orange-600 to-orange-400'
                        : 'bg-slate-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid gap-3 mt-2.5" style={{ gridTemplateColumns: `repeat(${Math.max(series.length, 1)}, minmax(0, 1fr))` }}>
          {series.map((point) => (
            <div key={point.label} className="text-center">
              <div className="text-[11px] font-semibold text-slate-600 truncate">{point.label}</div>
              <div className="text-[10px] text-slate-400">{point.orders} ord</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

