import React from 'react';
import { Currency, HoldingItem } from '../types';
import {
  calculateCategoryTotals,
  calculateTotalPortfolio,
  formatCurrency,
} from '../utils/formatters';

interface HeroSummaryProps {
  holdings: HoldingItem[];
  currency: Currency;
  isPulsingTotal?: boolean;
}

export const HeroSummary: React.FC<HeroSummaryProps> = ({
  holdings,
  currency,
  isPulsingTotal = false,
}) => {
  const totalVal = calculateTotalPortfolio(holdings);
  const categoryTotals = calculateCategoryTotals(holdings);

  const goldVal = categoryTotals['Physical Precious Metals'];
  const stocksVal = categoryTotals['Stocks / Shares'];
  const etfsVal = categoryTotals['ETFs / Mutual Funds'];
  const cryptoVal = categoryTotals['Cryptocurrency'];
  const digComVal = categoryTotals['Digital Commodities'];
  const cashVal = categoryTotals['Cash'];
  const realEstateVal = categoryTotals['Real Estate / Land'];

  const goldPct = totalVal > 0 ? (goldVal / totalVal) * 100 : 0;
  const stocksPct = totalVal > 0 ? (stocksVal / totalVal) * 100 : 0;
  const etfsPct = totalVal > 0 ? (etfsVal / totalVal) * 100 : 0;
  const cryptoPct = totalVal > 0 ? (cryptoVal / totalVal) * 100 : 0;
  const digComPct = totalVal > 0 ? (digComVal / totalVal) * 100 : 0;
  const cashPct = totalVal > 0 ? (cashVal / totalVal) * 100 : 0;
  const realEstatePct = totalVal > 0 ? (realEstateVal / totalVal) * 100 : 0;

  // Nisab threshold: approx 85 grams of gold at current rate (€5,280.00 equivalent)
  const nisabGoldThreshold = 5280.0;
  const isNisabMet = totalVal >= nisabGoldThreshold;

  return (
    <section className="bg-white border border-[#c4c7c3] rounded-xl p-5 shadow-2xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Net Halal Asset Value */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#c4c7c3]/60 pr-0 md:pr-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-[#444845] tracking-wider uppercase">
              Total Net Halal Asset Value
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3a674f] bg-[#bceecf]/60 px-2 py-0.5 rounded-full">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              +5.04% gain
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span
              id="portfolio-total-val"
              className={`text-4xl sm:text-5xl font-semibold tracking-tight font-headline tabular-nums transition-colors duration-500 ${
                isPulsingTotal ? 'text-[#3a674f] scale-102 transform' : 'text-[#090e0b]'
              }`}
            >
              {formatCurrency(totalVal, currency)}
            </span>
            <span className="text-xs text-[#747874] font-medium">{currency}</span>
          </div>

          <p className="text-xs text-[#444845] mt-1">
            Verified across {new Set(holdings.map((h) => h.category)).size} distinct asset classes
          </p>
        </div>

        {/* Middle: Shariah Compliance & Nisab Threshold */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#c4c7c3]/60 px-0 md:px-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#bceecf] text-[#406d55] rounded-full text-xs font-semibold">
              <span className="material-symbols-outlined text-sm text-[#224f39]">check_circle</span>
              98.2% Halal Compliant
            </span>
            <span className="text-[11px] text-[#747874] font-medium">AAOIFI Screened</span>
          </div>

          <div className="mt-3 pt-2 border-t border-[#c4c7c3]/40 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#444845] block font-medium">
                Nisab Benchmark Status:
              </span>
              <span className="text-xs text-[#3a674f] font-semibold">
                {isNisabMet
                  ? `Met (${formatCurrency(nisabGoldThreshold, currency)} Gold Threshold)`
                  : `Below Nisab (${formatCurrency(nisabGoldThreshold, currency)})`}
              </span>
            </div>
            <span
              className="material-symbols-outlined text-[#3a674f] text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              verified
            </span>
          </div>
        </div>

        {/* Right: Multi-segment Category Distribution Bar */}
        <div className="md:col-span-4 pl-0 md:pl-2 flex flex-col justify-center">
          <div className="flex justify-between items-center text-[11px] text-[#444845] mb-2 font-medium">
            <span>Category Distribution Ratio</span>
            <span className="font-semibold text-[#090e0b]">7 Categories</span>
          </div>

          {/* Stacked Bar Segment */}
          <div className="w-full h-3 bg-[#efe7dc] rounded-full overflow-hidden flex shadow-inner">
            {/* Precious Metals */}
            <div
              className="h-full bg-amber-700/85 transition-all duration-500 hover:opacity-90"
              style={{ width: `${goldPct}%` }}
              title={`Physical Precious Metals: ${goldPct.toFixed(1)}%`}
            />
            {/* Stocks */}
            <div
              className="h-full bg-[#1f2421] transition-all duration-500 hover:opacity-90"
              style={{ width: `${stocksPct}%` }}
              title={`Stocks / Shares: ${stocksPct.toFixed(1)}%`}
            />
            {/* ETFs */}
            <div
              className="h-full bg-[#3a674f] transition-all duration-500 hover:opacity-90"
              style={{ width: `${etfsPct}%` }}
              title={`ETFs / Mutual Funds: ${etfsPct.toFixed(1)}%`}
            />
            {/* Crypto */}
            <div
              className="h-full bg-[#747874] transition-all duration-500 hover:opacity-90"
              style={{ width: `${cryptoPct}%` }}
              title={`Cryptocurrency: ${cryptoPct.toFixed(1)}%`}
            />
            {/* Digital Commodities */}
            <div
              className="h-full bg-stone-400 transition-all duration-500 hover:opacity-90"
              style={{ width: `${Math.max(digComPct, 0.3)}%` }}
              title={`Digital Commodities: ${digComPct.toFixed(1)}%`}
            />
            {/* Cash */}
            <div
              className="h-full bg-blue-400 transition-all duration-500 hover:opacity-90"
              style={{ width: `${Math.max(cashPct, 0.3)}%` }}
              title={`Cash: ${cashPct.toFixed(1)}%`}
            />
            {/* Real Estate */}
            <div
              className="h-full bg-stone-600 transition-all duration-500 hover:opacity-90"
              style={{ width: `${Math.max(realEstatePct, 0.3)}%` }}
              title={`Real Estate / Land: ${realEstatePct.toFixed(1)}%`}
            />
          </div>

          {/* Mini Legend */}
          <div className="grid grid-cols-3 gap-y-1 text-[11px] text-[#747874] mt-2.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-700/85 flex-shrink-0"></span>
              Metals {goldPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#1f2421] flex-shrink-0"></span>
              Stocks {stocksPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3a674f] flex-shrink-0"></span>
              ETFs {etfsPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#747874] flex-shrink-0"></span>
              Crypto {cryptoPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-stone-400 flex-shrink-0"></span>
              Dig.Com {digComPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0"></span>
              Cash {cashPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-stone-600 flex-shrink-0"></span>
              Real Est. {realEstatePct.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
