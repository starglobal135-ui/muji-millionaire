import React from 'react';
import { Currency, HoldingItem } from '../types';
import {
  calculateCategoryTotals,
  calculateTotalGain,
  calculateTotalPortfolio,
  formatCurrency,
} from '../utils/formatters';

interface PortfolioViewProps {
  holdings: HoldingItem[];
  currency: Currency;
  onNavigateToHoldings: () => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  holdings,
  currency,
  onNavigateToHoldings,
}) => {
  const totalVal = calculateTotalPortfolio(holdings);
  const totalGain = calculateTotalGain(holdings);
  const categoryTotals = calculateCategoryTotals(holdings);

  const nisabGoldThreshold = 5280.0;
  const nisabProgress = Math.min((totalVal / nisabGoldThreshold) * 100, 100);

  const targets = [
    {
      category: 'Physical Precious Metals',
      target: 25,
      current: totalVal > 0 ? (categoryTotals['Physical Precious Metals'] / totalVal) * 100 : 0,
      color: 'bg-amber-700/85',
      desc: 'Capital preservation & physical wealth anchoring',
    },
    {
      category: 'Stocks / Shares',
      target: 25,
      current: totalVal > 0 ? (categoryTotals['Stocks / Shares'] / totalVal) * 100 : 0,
      color: 'bg-[#1f2421]',
      desc: 'Screened global innovation equities with debt <33%',
    },
    {
      category: 'ETFs / Mutual Funds',
      target: 20,
      current: totalVal > 0 ? (categoryTotals['ETFs / Mutual Funds'] / totalVal) * 100 : 0,
      color: 'bg-[#3a674f]',
      desc: 'Broad-market AAOIFI index-tracking funds',
    },
    {
      category: 'Cryptocurrency',
      target: 15,
      current: totalVal > 0 ? (categoryTotals['Cryptocurrency'] / totalVal) * 100 : 0,
      color: 'bg-[#747874]',
      desc: 'Air-gapped hardware cold storage spot reserves',
    },
    {
      category: 'Digital Commodities',
      target: 5,
      current: totalVal > 0 ? (categoryTotals['Digital Commodities'] / totalVal) * 100 : 0,
      color: 'bg-stone-400',
      desc: 'Fractional allocated digital commodity positions',
    },
    {
      category: 'Cash',
      target: 5,
      current: totalVal > 0 ? (categoryTotals['Cash'] / totalVal) * 100 : 0,
      color: 'bg-blue-400',
      desc: 'Liquid emergency reserve (non-interest-bearing accounts)',
    },
    {
      category: 'Real Estate / Land',
      target: 5,
      current: totalVal > 0 ? (categoryTotals['Real Estate / Land'] / totalVal) * 100 : 0,
      color: 'bg-stone-600',
      desc: 'Illiquid hard assets — land, property, agricultural',
    },
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 shadow-2xs">
          <span className="text-[11px] font-semibold text-[#747874] uppercase tracking-wider">
            Total Capital Deployed
          </span>
          <div className="text-3xl font-semibold text-[#090e0b] tabular-nums mt-1 font-headline">
            {formatCurrency(totalVal, currency)}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#3a674f] font-semibold mt-2">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>+{formatCurrency(totalGain, currency)} unrealized return (+5.04%)</span>
          </div>
        </div>

        <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-[#747874] uppercase tracking-wider">
              Nisab Gold Benchmark
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 bg-[#bceecf] text-[#224f39] rounded-full">
              Threshold Met
            </span>
          </div>
          <div className="text-3xl font-semibold text-[#090e0b] tabular-nums mt-1 font-headline">
            {formatCurrency(nisabGoldThreshold, currency)}
          </div>
          <div className="mt-2.5">
            <div className="flex justify-between text-[11px] text-[#444845] mb-1">
              <span>85g Pure Gold Equivalent</span>
              <span className="font-semibold">{nisabProgress.toFixed(0)}%</span>
            </div>
            <div className="w-full h-2 bg-[#efe7dc] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3a674f] transition-all duration-500"
                style={{ width: `${nisabProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 shadow-2xs">
          <span className="text-[11px] font-semibold text-[#747874] uppercase tracking-wider">
            Sovereign Custody Grade
          </span>
          <div className="text-3xl font-semibold text-[#090e0b] tabular-nums mt-1 font-headline">
            Tier-1 A+
          </div>
          <p className="text-xs text-[#444845] mt-2">
            100% physically audited custody or air-gapped cold storage. No fractional-reserve or hypothecated lending.
          </p>
        </div>
      </div>

      {/* Target Asset Allocation & Rebalancing */}
      <div className="bg-white border border-[#c4c7c3] rounded-xl p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#c4c7c3] gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#090e0b] font-headline">
              Tactical Asset Allocation & Rebalancing
            </h2>
            <p className="text-xs text-[#747874]">
              Comparison between current portfolio weights and target Shariah asset allocation parameters.
            </p>
          </div>
          <button
            onClick={onNavigateToHoldings}
            className="px-3 py-1.5 bg-[#f5ede2] text-[#090e0b] rounded-lg text-xs font-semibold hover:bg-[#efe7dc] self-start sm:self-auto"
          >
            Manage Holdings →
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {targets.map((t) => {
            const diff = t.current - t.target;
            return (
              <div key={t.category} className="p-4 bg-[#faf3e7]/60 rounded-xl border border-[#efe7dc]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div>
                    <div className="font-semibold text-xs text-[#090e0b]">{t.category}</div>
                    <div className="text-[11px] text-[#747874]">{t.desc}</div>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <span className="text-[#444845]">
                      Current: <strong className="text-[#090e0b]">{t.current.toFixed(1)}%</strong>
                    </span>
                    <span className="text-[#444845]">
                      Target: <strong className="text-[#090e0b]">{t.target}%</strong>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        Math.abs(diff) < 2
                          ? 'bg-[#bceecf] text-[#224f39]'
                          : diff > 0
                          ? 'bg-[#efe7dc] text-[#1f2421]'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {Math.abs(diff) < 2
                        ? 'Optimal Balance'
                        : diff > 0
                        ? `+${diff.toFixed(1)}% (Slightly Overweight)`
                        : `${diff.toFixed(1)}% (Underweight)`}
                    </span>
                  </div>
                </div>

                {/* Progress bar comparison */}
                <div className="w-full h-2.5 bg-[#efe7dc] rounded-full overflow-hidden flex">
                  <div
                    className={`h-full ${t.color}`}
                    style={{ width: `${Math.min(t.current, 100)}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
