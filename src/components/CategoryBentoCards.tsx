import React from 'react';
import { AssetCategory, Currency, HoldingItem } from '../types';
import {
  calculateCategoryTotals,
  calculateTotalPortfolio,
  formatCurrency,
} from '../utils/formatters';

interface CategoryBentoCardsProps {
  holdings: HoldingItem[];
  currency: Currency;
  selectedCategoryFilter: AssetCategory | null;
  onSelectCategoryFilter: (cat: AssetCategory | null) => void;
}

export const CategoryBentoCards: React.FC<CategoryBentoCardsProps> = ({
  holdings,
  currency,
  selectedCategoryFilter,
  onSelectCategoryFilter,
}) => {
  const totalVal = calculateTotalPortfolio(holdings);
  const categoryTotals = calculateCategoryTotals(holdings);

  const cards: {
    category: AssetCategory;
    title: string;
    icon: string;
    iconColor: string;
    badgeText: string;
    badgeBg: string;
    badgeTextColor: string;
    subtitle: string;
  }[] = [
    {
      category: 'Physical Precious Metals',
      title: 'Physical Precious Metals',
      icon: 'savings',
      iconColor: 'text-amber-800',
      badgeText: '100% Halal',
      badgeBg: 'bg-[#bceecf]',
      badgeTextColor: 'text-[#224f39]',
      subtitle: `Physical Vault • ${
        holdings.filter((h) => h.category === 'Physical Precious Metals').length
      } Assets`,
    },
    {
      category: 'Stocks / Shares',
      title: 'Stocks / Shares',
      icon: 'show_chart',
      iconColor: 'text-[#090e0b]',
      badgeText: 'AAOIFI Std 21',
      badgeBg: 'bg-[#efe7dc]',
      badgeTextColor: 'text-[#444845]',
      subtitle: `Shares & Capital • ${
        holdings.filter((h) => h.category === 'Stocks / Shares').length
      } Assets`,
    },
    {
      category: 'ETFs / Mutual Funds',
      title: 'ETFs / Mutual Funds',
      icon: 'pie_chart',
      iconColor: 'text-[#3a674f]',
      badgeText: '100% Shariah',
      badgeBg: 'bg-[#bceecf]',
      badgeTextColor: 'text-[#224f39]',
      subtitle: `Custody Broker • ${
        holdings.filter((h) => h.category === 'ETFs / Mutual Funds').length
      } Fund`,
    },
    {
      category: 'Cryptocurrency',
      title: 'Cryptocurrency',
      icon: 'currency_bitcoin',
      iconColor: 'text-[#1f2421]',
      badgeText: 'Zero Riba / Spot',
      badgeBg: 'bg-[#f5ede2]',
      badgeTextColor: 'text-[#444845]',
      subtitle: `Cold / Coinbase • ${
        holdings.filter((h) => h.category === 'Cryptocurrency').length
      } Assets`,
    },
    {
      category: 'Digital Commodities',
      title: 'Digital Commodities',
      icon: 'grain',
      iconColor: 'text-[#747874]',
      badgeText: 'Fractional',
      badgeBg: 'bg-[#f5ede2]',
      badgeTextColor: 'text-[#747874]',
      subtitle: `Revolut • ${
        holdings.filter((h) => h.category === 'Digital Commodities').length
      } Assets`,
    },
    {
      category: 'Cash',
      title: 'Cash & Liquid Reserves',
      icon: 'payments',
      iconColor: 'text-blue-700',
      badgeText: 'Liquid Reserve',
      badgeBg: 'bg-blue-50',
      badgeTextColor: 'text-blue-700',
      subtitle: `N26 / Revolut • ${
        holdings.filter((h) => h.category === 'Cash').length
      } Accounts`,
    },
    {
      category: 'Real Estate / Land',
      title: 'Real Estate / Land',
      icon: 'home_work',
      iconColor: 'text-stone-600',
      badgeText: 'Illiquid Asset',
      badgeBg: 'bg-stone-100',
      badgeTextColor: 'text-stone-700',
      subtitle: `Land / Property • ${
        holdings.filter((h) => h.category === 'Real Estate / Land').length
      } Assets`,
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
      {cards.map((card) => {
        const val = categoryTotals[card.category] || 0;
        const pct = totalVal > 0 ? (val / totalVal) * 100 : 0;
        const isSelected = selectedCategoryFilter === card.category;

        return (
          <div
            key={card.category}
            onClick={() =>
              onSelectCategoryFilter(isSelected ? null : card.category)
            }
            className={`bg-white border rounded-xl p-4 flex flex-col justify-between transition-all cursor-pointer select-none hover:shadow-xs ${
              isSelected
                ? 'border-[#090e0b] ring-2 ring-[#090e0b]/10 bg-[#faf3e7]/40'
                : 'border-[#c4c7c3] hover:border-[#747874]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#f5ede2] flex items-center justify-center">
                  <span className={`material-symbols-outlined text-base ${card.iconColor}`}>
                    {card.icon}
                  </span>
                </span>
                <span
                  className={`px-2 py-0.5 text-[11px] rounded-full font-medium ${card.badgeBg} ${card.badgeTextColor}`}
                >
                  {card.badgeText}
                </span>
              </div>

              <h3 className="text-xs font-semibold text-[#1e1b15]">{card.title}</h3>
              <p className="text-[11px] text-[#747874] mt-0.5">{card.subtitle}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#c4c7c3]/60 flex items-baseline justify-between">
              <span className="text-lg font-semibold text-[#090e0b] tabular-nums font-headline">
                {formatCurrency(val, currency)}
              </span>
              <span className="text-xs text-[#444845] font-semibold">
                {pct.toFixed(1)}%
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
};
