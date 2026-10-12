import React, { useState } from 'react';
import {
  AssetCategory,
  Currency,
  CustodyPlatform,
  HoldingItem,
  ViewDensity,
  ViewGrouping,
} from '../types';
import { formatCurrency, formatNumber, aggregateHoldings } from '../utils/formatters';

interface HoldingsTableProps {
  holdings: HoldingItem[];
  currency: Currency;
  viewGrouping: ViewGrouping;
  onViewGroupingChange: (vg: ViewGrouping) => void;
  viewDensity: ViewDensity;
  onViewDensityChange: (vd: ViewDensity) => void;
  onOpenAddModalWithCategory?: (cat: AssetCategory) => void;
  onOpenRecalculateModal: (item: HoldingItem) => void;
  onOpenEditModal: (item: HoldingItem) => void;
  onDeleteHolding: (id: string) => void;
  selectedCategoryFilter: AssetCategory | null;
}

export const HoldingsTable: React.FC<HoldingsTableProps> = ({
  holdings,
  currency,
  viewGrouping,
  onViewGroupingChange,
  viewDensity,
  onViewDensityChange,
  onOpenAddModalWithCategory,
  onOpenRecalculateModal,
  onOpenEditModal,
  onDeleteHolding,
  selectedCategoryFilter,
}) => {
  const isCompact = viewDensity === 'compact';
  // Track which aggregated asset rows are expanded to show per-platform breakdown
  const [expandedAssets, setExpandedAssets] = useState<Set<string>>(new Set());

  const toggleAssetExpand = (ticker: string) => {
    setExpandedAssets((prev) => {
      const next = new Set(prev);
      if (next.has(ticker)) next.delete(ticker);
      else next.add(ticker);
      return next;
    });
  };

  // Category view configuration
  const categoryGroups: {
    category: AssetCategory;
    title: string;
    icon: string;
    iconColor: string;
    badgeText: string;
    badgeBg: string;
    badgeTextColor: string;
    addActionLabel: string;
  }[] = [
    {
      category: 'Physical Precious Metals',
      title: 'Physical Precious Metals',
      icon: 'savings',
      iconColor: 'text-amber-800',
      badgeText: 'Direct Qabd / Vault Custody',
      badgeBg: 'bg-[#bceecf]',
      badgeTextColor: 'text-[#224f39]',
      addActionLabel: 'Add to Vault +',
    },
    {
      category: 'ETFs / Mutual Funds',
      title: 'ETFs / Mutual Funds',
      icon: 'pie_chart',
      iconColor: 'text-[#3a674f]',
      badgeText: 'AAOIFI Screened Fund',
      badgeBg: 'bg-[#bceecf]',
      badgeTextColor: 'text-[#224f39]',
      addActionLabel: 'Add ETF Holding +',
    },
    {
      category: 'Stocks / Shares',
      title: 'Stocks / Shares',
      icon: 'show_chart',
      iconColor: 'text-[#090e0b]',
      badgeText: 'Screened Debt < 33%',
      badgeBg: 'bg-[#e9e1d6]',
      badgeTextColor: 'text-[#444845]',
      addActionLabel: 'Add Equities +',
    },
    {
      category: 'Cryptocurrency',
      title: 'Cryptocurrency',
      icon: 'currency_bitcoin',
      iconColor: 'text-[#1f2421]',
      badgeText: 'Spot Only • Zero Riba / Lending',
      badgeBg: 'bg-[#e9e1d6]',
      badgeTextColor: 'text-[#444845]',
      addActionLabel: 'Add Spot Asset +',
    },
    {
      category: 'Digital Commodities',
      title: 'Digital Commodities',
      icon: 'grain',
      iconColor: 'text-[#747874]',
      badgeText: 'Fractional Allocated',
      badgeBg: 'bg-[#f5ede2]',
      badgeTextColor: 'text-[#747874]',
      addActionLabel: 'Add Commodity +',
    },
    {
      category: 'Cash',
      title: 'Cash & Liquid Reserves',
      icon: 'payments',
      iconColor: 'text-blue-700',
      badgeText: 'Liquid Reserve',
      badgeBg: 'bg-blue-50',
      badgeTextColor: 'text-blue-700',
      addActionLabel: 'Add Cash +',
    },
    {
      category: 'Real Estate / Land',
      title: 'Real Estate / Land',
      icon: 'home_work',
      iconColor: 'text-stone-600',
      badgeText: 'Illiquid Asset',
      badgeBg: 'bg-stone-100',
      badgeTextColor: 'text-stone-700',
      addActionLabel: 'Add Property +',
    },
  ];

  // Platform view configuration
  const platformGroups: {
    platform: CustodyPlatform;
    title: string;
    icon: string;
    badgeText: string;
  }[] = [
    {
      platform: 'Coinbase',
      title: 'Coinbase Brokerage',
      icon: 'account_balance_wallet',
      badgeText: '100% Spot Reserve Custody',
    },
    {
      platform: 'N26',
      title: 'N26 Investment Account',
      icon: 'account_balance',
      badgeText: 'Regulated EU Bank Custody',
    },
    {
      platform: 'Shares App',
      title: 'Shares App Custody Broker',
      icon: 'account_balance',
      badgeText: 'Segregated Client Accounts',
    },
    {
      platform: 'Revolut',
      title: 'Revolut Digital Commodities',
      icon: 'bar_chart',
      badgeText: 'Digital Spot Commodities',
    },
    {
      platform: 'Physical Vault',
      title: 'Physical Safe Deposit Vault',
      icon: 'lock',
      badgeText: 'Direct Physical Possession (Qabd)',
    },
    {
      platform: 'Cold Storage',
      title: 'Air-gapped Hardware Ledger',
      icon: 'lock',
      badgeText: 'Self-Sovereign Cold Key',
    },
    {
      platform: 'Allocated Vault',
      title: 'Allocated Bullion Vault',
      icon: 'lock',
      badgeText: 'Serial-Numbered Allocation',
    },
    {
      platform: 'Capital.com',
      title: 'Capital.com Direct Shares',
      icon: 'account_balance',
      badgeText: 'Non-leveraged Equity Ledger',
    },
    {
      platform: 'Degiro',
      title: 'Degiro Broker',
      icon: 'account_balance',
      badgeText: 'European Regulated Broker',
    },
    {
      platform: 'Trading 212',
      title: 'Trading 212',
      icon: 'account_balance',
      badgeText: 'Commission-Free Equity',
    },
  ];

  const getPlatformIcon = (platform: CustodyPlatform) => {
    switch (platform) {
      case 'Physical Vault':
      case 'Cold Storage':
      case 'Allocated Vault':
        return 'lock';
      case 'Shares App':
      case 'Capital.com':
      case 'N26':
      case 'Degiro':
      case 'Trading 212':
        return 'account_balance';
      case 'Coinbase':
        return 'account_balance_wallet';
      case 'Revolut':
        return 'bar_chart';
      default:
        return 'inventory_2';
    }
  };

  const renderComplianceBadge = (item: HoldingItem) => {
    if (item.category === 'Stocks / Shares') {
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#406d55] rounded-full text-[11px] font-semibold">
            Halal
          </span>
          {item.purifyDivsPercentage && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#e9e1d6] text-[#312008] rounded-full text-[11px] font-medium"
              title={`Purify non-permissible interest yields: ${item.purifyDivsPercentage}%`}
            >
              <span className="material-symbols-outlined text-xs">water_drop</span>
              Purify Divs ({item.purifyDivsPercentage}%)
            </span>
          )}
        </div>
      );
    }

    if (item.complianceStatus === '100% Shariah Compliant') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#406d55] rounded-full text-[11px] font-semibold">
          <span
            className="material-symbols-outlined text-xs"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            verified
          </span>
          100% Shariah Compliant
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#406d55] rounded-full text-[11px] font-semibold">
        <span
          className="material-symbols-outlined text-xs"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          check_circle
        </span>
        {item.complianceStatus}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Dual View Switcher Tab Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#c4c7c3] gap-4">
        <div className="flex items-center gap-2 -mb-px">
          {/* Tab 1: By Asset Category */}
          <button
            onClick={() => onViewGroupingChange('category')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-colors cursor-pointer ${
              viewGrouping === 'category'
                ? 'border-[#090e0b] text-[#090e0b]'
                : 'border-transparent text-[#444845] hover:text-[#090e0b]'
            }`}
          >
            <span
              className="material-symbols-outlined text-base"
              style={{
                fontVariationSettings: viewGrouping === 'category' ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              category
            </span>
            <span>By Asset Category</span>
            <span className="px-2 py-0.5 text-[11px] bg-[#efe7dc] rounded-full text-[#090e0b] font-medium">
              7 Categories
            </span>
          </button>

          {/* Tab 2: By Platform / Custody */}
          <button
            onClick={() => onViewGroupingChange('platform')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
              viewGrouping === 'platform'
                ? 'border-[#090e0b] text-[#090e0b] font-semibold'
                : 'border-transparent text-[#444845] hover:text-[#090e0b]'
            }`}
          >
            <span
              className="material-symbols-outlined text-base"
              style={{
                fontVariationSettings: viewGrouping === 'platform' ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              account_balance
            </span>
            <span>By Platform</span>
            <span className="px-2 py-0.5 text-[11px] bg-[#faf3e7] rounded-full text-[#747874] font-medium">
              6 Apps
            </span>
          </button>

          {/* Tab 3: By Asset — Aggregated across all platforms */}
          <button
            onClick={() => onViewGroupingChange('asset')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
              viewGrouping === 'asset'
                ? 'border-[#090e0b] text-[#090e0b] font-semibold'
                : 'border-transparent text-[#444845] hover:text-[#090e0b]'
            }`}
          >
            <span
              className="material-symbols-outlined text-base"
              style={{
                fontVariationSettings: viewGrouping === 'asset' ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              merge
            </span>
            <span>By Asset (Combined)</span>
            <span className="px-2 py-0.5 text-[11px] bg-[#bceecf] rounded-full text-[#224f39] font-semibold">
              Auto-Merged
            </span>
          </button>
        </div>

        {/* Table View Utility Settings */}
        <div className="flex items-center gap-2 pb-2 sm:pb-0">
          {selectedCategoryFilter && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#efe7dc] text-[#090e0b] rounded-lg text-xs">
              <span>Filtered: {selectedCategoryFilter}</span>
              <button
                onClick={() => onOpenAddModalWithCategory?.(selectedCategoryFilter)}
                className="hover:text-red-700 ml-1"
                title="Clear filter"
              >
                ×
              </button>
            </div>
          )}
          <span className="text-[11px] text-[#747874] font-medium">View Density:</span>
          <button
            onClick={() => onViewDensityChange('standard')}
            className={`px-2.5 py-1 text-xs rounded-lg font-semibold cursor-pointer transition-colors ${
              viewDensity === 'standard'
                ? 'bg-[#f5ede2] text-[#090e0b]'
                : 'text-[#444845] hover:bg-[#faf3e7]'
            }`}
          >
            Standard
          </button>
          <button
            onClick={() => onViewDensityChange('compact')}
            className={`px-2.5 py-1 text-xs rounded-lg font-semibold cursor-pointer transition-colors ${
              viewDensity === 'compact'
                ? 'bg-[#f5ede2] text-[#090e0b]'
                : 'text-[#444845] hover:bg-[#faf3e7]'
            }`}
          >
            Compact
          </button>
        </div>
      </div>

      {/* RENDER GROUPED TABLES */}
      <div className="flex flex-col gap-6">
        {viewGrouping === 'asset' ? (
          // ================= RENDER BY ASSET (AGGREGATED) =================
          (() => {
            const aggregated = aggregateHoldings(
              selectedCategoryFilter
                ? holdings.filter((h) => h.category === selectedCategoryFilter)
                : holdings
            );
            const multiPlatformCount = aggregated.filter((a) => a.platforms.length > 1).length;

            return (
              <div className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
                {/* Header */}
                <div className="bg-[#faf3e7] px-4 sm:px-6 py-3.5 border-b border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#3a674f]">merge</span>
                      <h2 className="text-base sm:text-lg font-semibold text-[#090e0b] font-headline">
                        All Assets — Cross-Platform Combined View
                      </h2>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-[#bceecf] text-[#224f39]">
                      {multiPlatformCount} assets held in multiple apps
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#444845]">
                    <span>
                      <strong className="text-[#090e0b]">{aggregated.length}</strong> unique assets
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-[#3a674f]">expand_circle_down</span>
                      Click row to see per-app breakdown
                    </span>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#c4c7c3]/80 text-xs font-semibold text-[#444845] tracking-wider uppercase bg-[#f5ede2]/40">
                        <th className={`px-4 sm:px-6 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Asset
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Apps
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold text-right ${isCompact ? 'py-2' : 'py-3'}`}>
                          Total Qty
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold text-right ${isCompact ? 'py-2' : 'py-3'}`}>
                          Unit Price
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold text-right ${isCompact ? 'py-2' : 'py-3'}`}>
                          Total Value
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold text-right ${isCompact ? 'py-2' : 'py-3'}`}>
                          Total P/L
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Shariah
                        </th>
                        <th className={`px-4 sm:px-6 font-semibold text-center ${isCompact ? 'py-2' : 'py-3'}`}>
                          Expand
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c4c7c3]/40 text-xs">
                      {aggregated.map((agg) => {
                        const isExpanded = expandedAssets.has(agg.ticker);
                        const isMulti = agg.platforms.length > 1;
                        return (
                          <React.Fragment key={agg.ticker}>
                            {/* Main aggregated row */}
                            <tr
                              className={`transition-colors group cursor-pointer ${
                                isExpanded ? 'bg-[#f5ede2]' : 'hover:bg-[#faf3e7]/60'
                              }`}
                              onClick={() => isMulti && toggleAssetExpand(agg.ticker)}
                            >
                              <td className={`px-4 sm:px-6 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                <div className="font-semibold text-[#090e0b] text-xs flex items-center gap-2">
                                  {isMulti && (
                                    <span
                                      className="material-symbols-outlined text-xs text-[#3a674f]"
                                      style={{ fontVariationSettings: isExpanded ? "'FILL' 1" : "'FILL' 0" }}
                                    >
                                      account_tree
                                    </span>
                                  )}
                                  {agg.name}
                                </div>
                                <div className="text-[11px] text-[#747874] mt-0.5 font-mono">
                                  {agg.ticker !== agg.name ? agg.ticker : ''}{' '}
                                  <span className="font-sans not-italic text-[#9aa09a]">
                                    {agg.category}
                                  </span>
                                </div>
                              </td>

                              <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {isMulti ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#224f39] rounded-full text-[11px] font-semibold">
                                    <span className="material-symbols-outlined text-xs">merge</span>
                                    {agg.platforms.length} apps
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f5ede2] text-[#444845] rounded text-[11px] font-medium">
                                    <span className="material-symbols-outlined text-xs">
                                      {getPlatformIcon(agg.platforms[0].custody)}
                                    </span>
                                    {agg.platforms[0].custody}
                                  </span>
                                )}
                              </td>

                              <td className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#090e0b] ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {formatNumber(agg.totalQuantity, agg.totalQuantity < 1 ? 4 : agg.totalQuantity % 1 === 0 ? 0 : 2)}{' '}
                                {agg.quantityUnit}
                              </td>

                              <td className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#444845] ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {formatCurrency(agg.unitPrice, currency)}
                              </td>

                              <td className={`px-3 sm:px-4 text-right font-bold tabular-nums text-[#090e0b] ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {formatCurrency(agg.totalValue, currency)}
                              </td>

                              <td className={`px-3 sm:px-4 text-right font-semibold tabular-nums text-[#3a674f] ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                +{formatCurrency(agg.totalGainLoss, currency)}
                              </td>

                              <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {agg.purifyDivsPercentage ? (
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#406d55] rounded-full text-[11px] font-semibold">Halal</span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#e9e1d6] text-[#312008] rounded-full text-[11px] font-medium">
                                      <span className="material-symbols-outlined text-xs">water_drop</span>
                                      {agg.purifyDivsPercentage}%
                                    </span>
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#bceecf] text-[#406d55] rounded-full text-[11px] font-semibold">
                                    <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                    {agg.complianceStatus}
                                  </span>
                                )}
                              </td>

                              <td className={`px-4 sm:px-6 text-center ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {isMulti ? (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); toggleAssetExpand(agg.ticker); }}
                                    className="p-1 hover:bg-[#efe7dc] rounded transition-colors text-[#444845]"
                                    title={isExpanded ? 'Collapse per-platform breakdown' : 'Expand to see each app'}
                                  >
                                    <span className="material-symbols-outlined text-base">
                                      {isExpanded ? 'expand_less' : 'expand_more'}
                                    </span>
                                  </button>
                                ) : (
                                  <div className="flex items-center justify-center gap-1 text-[#444845]">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const h = holdings.find((x) => x.id === agg.platforms[0].holdingId);
                                        if (h) onOpenEditModal(h);
                                      }}
                                      className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                      title="Edit"
                                    >
                                      <span className="material-symbols-outlined text-base">edit_note</span>
                                    </button>
                                    <button
                                      onClick={(e) => { e.stopPropagation(); onDeleteHolding(agg.platforms[0].holdingId); }}
                                      className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-colors"
                                      title="Delete"
                                    >
                                      <span className="material-symbols-outlined text-base">delete</span>
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>

                            {/* Expanded per-platform breakdown rows */}
                            {isExpanded && isMulti && agg.platforms.map((p) => (
                              <tr key={p.holdingId} className="bg-[#faf3e7]/50 border-l-4 border-l-[#3a674f]">
                                <td className={`px-4 sm:px-6 pl-10 ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  <div className="text-[11px] text-[#444845] flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-xs text-[#9aa09a]">subdirectory_arrow_right</span>
                                    <span className="font-medium">{p.custody}</span> tranche
                                  </div>
                                </td>
                                <td className={`px-3 sm:px-4 ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f5ede2] text-[#1e1b15] rounded text-[11px] font-medium">
                                    <span className="material-symbols-outlined text-xs text-[#444845]">
                                      {getPlatformIcon(p.custody)}
                                    </span>
                                    {p.custody}
                                  </span>
                                </td>
                                <td className={`px-3 sm:px-4 text-right text-[11px] font-medium tabular-nums text-[#444845] ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  {formatNumber(p.quantity, p.quantity < 1 ? 4 : 2)} {agg.quantityUnit}
                                </td>
                                <td className={`px-3 sm:px-4 text-right text-[11px] tabular-nums text-[#747874] ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  —
                                </td>
                                <td className={`px-3 sm:px-4 text-right text-[11px] font-semibold tabular-nums text-[#090e0b] ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  {formatCurrency(p.value, currency)}
                                </td>
                                <td className={`px-3 sm:px-4 text-right text-[11px] font-medium tabular-nums text-[#3a674f] ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  +{formatCurrency(p.gainLoss, currency)}
                                </td>
                                <td className={`px-3 sm:px-4 ${isCompact ? 'py-1.5' : 'py-2.5'}`} />
                                <td className={`px-4 sm:px-6 text-center ${isCompact ? 'py-1.5' : 'py-2.5'}`}>
                                  <div className="flex items-center justify-center gap-1 text-[#444845]">
                                    <button
                                      onClick={() => {
                                        const h = holdings.find((x) => x.id === p.holdingId);
                                        if (h) onOpenRecalculateModal(h);
                                      }}
                                      className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                      title="Recalculate"
                                    >
                                      <span className="material-symbols-outlined text-sm">calculate</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        const h = holdings.find((x) => x.id === p.holdingId);
                                        if (h) onOpenEditModal(h);
                                      }}
                                      className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                      title="Edit this tranche"
                                    >
                                      <span className="material-symbols-outlined text-sm">edit_note</span>
                                    </button>
                                    <button
                                      onClick={() => onDeleteHolding(p.holdingId)}
                                      className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-colors"
                                      title="Delete this tranche"
                                    >
                                      <span className="material-symbols-outlined text-sm">delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()
        ) : viewGrouping === 'category' ? (
          // ================= RENDER BY CATEGORY =================
          (() => {
            const knownCategories = new Set(categoryGroups.map((g) => g.category));
            const customCategoryItems = holdings.filter(
              (h) => !knownCategories.has(h.category) &&
                (!selectedCategoryFilter || selectedCategoryFilter === h.category)
            );
            const customCategories = [...new Set(customCategoryItems.map((h) => h.category))];

            return (
              <>
                {categoryGroups
                  .filter((cg) => !selectedCategoryFilter || selectedCategoryFilter === cg.category)
                  .map((group) => {
              const groupItems = holdings.filter((h) => h.category === group.category);
              const groupSubtotal = groupItems.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0
              );

              if (groupItems.length === 0 && selectedCategoryFilter) return null;

              return (
                <div
                  key={group.category}
                  className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs"
                >
                  {/* Group Header */}
                  <div className="bg-[#faf3e7] px-4 sm:px-6 py-3.5 border-b border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined ${group.iconColor}`}>
                          {group.icon}
                        </span>
                        <h2 className="text-base sm:text-lg font-semibold text-[#090e0b] font-headline">
                          {group.title}
                        </h2>
                      </div>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${group.badgeBg} ${group.badgeTextColor}`}
                      >
                        {group.badgeText}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-normal">
                      <span className="text-[#444845]">
                        Subtotal:{' '}
                        <strong className="text-[#090e0b] font-semibold tabular-nums font-numeric">
                          {formatCurrency(groupSubtotal, currency)}
                        </strong>
                      </span>
                      <button
                        onClick={() => onOpenAddModalWithCategory?.(group.category)}
                        className="text-xs font-semibold text-[#3a674f] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>{group.addActionLabel}</span>
                      </button>
                    </div>
                  </div>

                  {/* Ledger Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#c4c7c3]/80 text-xs font-semibold text-[#444845] tracking-wider uppercase bg-[#f5ede2]/40">
                          <th className={`px-4 sm:px-6 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                            Asset Name & Spec
                          </th>
                          <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                            Custody Platform
                          </th>
                          <th
                            className={`px-3 sm:px-4 font-semibold text-right ${
                              isCompact ? 'py-2' : 'py-3'
                            }`}
                          >
                            Quantity
                          </th>
                          <th
                            className={`px-3 sm:px-4 font-semibold text-right ${
                              isCompact ? 'py-2' : 'py-3'
                            }`}
                          >
                            Live Unit Price
                          </th>
                          <th
                            className={`px-3 sm:px-4 font-semibold text-right ${
                              isCompact ? 'py-2' : 'py-3'
                            }`}
                          >
                            Position Value
                          </th>
                          <th
                            className={`px-3 sm:px-4 font-semibold text-right ${
                              isCompact ? 'py-2' : 'py-3'
                            }`}
                          >
                            Gain / Loss
                          </th>
                          <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                            Shariah Compliance
                          </th>
                          <th
                            className={`px-4 sm:px-6 font-semibold text-right ${
                              isCompact ? 'py-2' : 'py-3'
                            }`}
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#c4c7c3]/40 text-xs">
                        {groupItems.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-6 text-center text-[#747874]">
                              No holdings currently in this category. Click "+ {group.addActionLabel}" to record one.
                            </td>
                          </tr>
                        ) : (
                          groupItems.map((item) => {
                            const posVal = item.quantity * item.unitPrice;
                            return (
                              <tr
                                key={item.id}
                                className="hover:bg-[#faf3e7]/60 transition-colors group"
                              >
                                <td className={`px-4 sm:px-6 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                  <div className="font-semibold text-[#090e0b] text-xs">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] text-[#747874] mt-0.5">
                                    {item.tickerOrSpec}
                                  </div>
                                </td>

                                <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f5ede2] text-[#1e1b15] rounded text-[11px] font-medium">
                                    <span className="material-symbols-outlined text-xs text-[#444845]">
                                      {getPlatformIcon(item.custody)}
                                    </span>
                                    {item.custody}
                                  </span>
                                </td>

                                <td
                                  className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#090e0b] ${
                                    isCompact ? 'py-2' : 'py-3.5'
                                  }`}
                                >
                                  {formatNumber(item.quantity, item.quantity < 1 ? 4 : item.quantity % 1 === 0 ? 0 : 2)}{' '}
                                  {item.quantityUnit}
                                </td>

                                <td
                                  className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#444845] ${
                                    isCompact ? 'py-2' : 'py-3.5'
                                  }`}
                                >
                                  {formatCurrency(item.unitPrice, currency)}
                                </td>

                                <td
                                  className={`px-3 sm:px-4 text-right font-semibold tabular-nums text-[#090e0b] ${
                                    isCompact ? 'py-2' : 'py-3.5'
                                  }`}
                                >
                                  {formatCurrency(posVal, currency)}
                                </td>

                                <td
                                  className={`px-3 sm:px-4 text-right font-semibold tabular-nums text-[#3a674f] ${
                                    isCompact ? 'py-2' : 'py-3.5'
                                  }`}
                                >
                                  +{formatCurrency(item.gainLoss, currency)}
                                </td>

                                <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                  {renderComplianceBadge(item)}
                                </td>

                                <td
                                  className={`px-4 sm:px-6 text-right ${
                                    isCompact ? 'py-2' : 'py-3.5'
                                  }`}
                                >
                                  <div className="flex items-center justify-end gap-1 text-[#444845]">
                                    <button
                                      onClick={() => onOpenRecalculateModal(item)}
                                      className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                      title="Recalculate live value"
                                    >
                                      <span className="material-symbols-outlined text-base">
                                        calculate
                                      </span>
                                    </button>
                                    <button
                                      onClick={() => onOpenEditModal(item)}
                                      className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                      title="Edit details"
                                    >
                                      <span className="material-symbols-outlined text-base">
                                        edit_note
                                      </span>
                                    </button>
                                    <button
                                      onClick={() => onDeleteHolding(item.id)}
                                      className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-colors"
                                      title="Delete holding"
                                    >
                                      <span className="material-symbols-outlined text-base">
                                        delete
                                      </span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}

                {/* Custom / unknown categories */}
                {customCategories.map((cat) => {
                  const groupItems = customCategoryItems.filter((h) => h.category === cat);
                  const groupSubtotal = groupItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
                  return (
                    <div key={cat} className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
                      <div className="bg-[#faf3e7] px-4 sm:px-6 py-3.5 border-b border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#747874]">folder</span>
                          <h2 className="text-base sm:text-lg font-semibold text-[#090e0b] font-headline">{cat}</h2>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-[#444845]">Subtotal: <strong className="text-[#090e0b] tabular-nums">{groupSubtotal.toFixed(2)}</strong></span>
                          <button onClick={() => onOpenAddModalWithCategory?.(cat)} className="text-xs font-semibold text-[#3a674f] hover:underline cursor-pointer">Add Holding +</button>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#c4c7c3]/80 text-xs font-semibold text-[#444845] tracking-wider uppercase bg-[#f5ede2]/40">
                              <th className="px-4 sm:px-6 py-3 font-semibold">Asset Name & Spec</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold">Platform</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Quantity</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Unit Price</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Value</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Gain / Loss</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold">Shariah</th>
                              <th className="px-4 sm:px-6 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#c4c7c3]/40 text-xs">
                            {groupItems.map((item) => (
                              <tr key={item.id} className="hover:bg-[#faf3e7]/60 transition-colors">
                                <td className="px-4 sm:px-6 py-3.5"><div className="font-semibold text-[#090e0b]">{item.name}</div><div className="text-[11px] text-[#747874] mt-0.5">{item.tickerOrSpec}</div></td>
                                <td className="px-3 sm:px-4 py-3.5"><span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f5ede2] text-[#1e1b15] rounded text-[11px] font-medium">{item.custody}</span></td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums">{item.quantity} {item.quantityUnit}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums text-[#444845]">{formatCurrency(item.unitPrice, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right font-semibold tabular-nums">{formatCurrency(item.quantity * item.unitPrice, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums text-[#3a674f]">+{formatCurrency(item.gainLoss, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5">{renderComplianceBadge(item)}</td>
                                <td className="px-4 sm:px-6 py-3.5 text-right">
                                  <div className="flex items-center justify-end gap-1 text-[#444845]">
                                    <button onClick={() => onOpenEditModal(item)} className="p-1 hover:bg-[#efe7dc] rounded"><span className="material-symbols-outlined text-base">edit_note</span></button>
                                    <button onClick={() => onDeleteHolding(item.id)} className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded"><span className="material-symbols-outlined text-base">delete</span></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()
        ) : (
          // ================= RENDER BY PLATFORM / CUSTODY =================
          (() => {
            const knownPlatforms = new Set(platformGroups.map((g) => g.platform));
            const customPlatforms = [...new Set(
              holdings.map((h) => h.custody).filter((p) => !knownPlatforms.has(p))
            )];

            return (
              <>
                {platformGroups.map((group) => {
            const groupItems = holdings.filter((h) => h.custody === group.platform);
            const groupSubtotal = groupItems.reduce(
              (sum, item) => sum + item.quantity * item.unitPrice,
              0
            );

            return (
              <div
                key={group.platform}
                className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs"
              >
                {/* Platform Header */}
                <div className="bg-[#faf3e7] px-4 sm:px-6 py-3.5 border-b border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#090e0b]">
                        {group.icon}
                      </span>
                      <h2 className="text-base sm:text-lg font-semibold text-[#090e0b] font-headline">
                        {group.title}
                      </h2>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-[#efe7dc] text-[#444845]">
                      {group.badgeText}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs flex-wrap">
                    <span className="text-[#444845]">
                      Platform Assets:{' '}
                      <strong className="text-[#090e0b] font-semibold">
                        {groupItems.length} holdings
                      </strong>
                    </span>
                    <span className="text-[#444845]">
                      Subtotal:{' '}
                      <strong className="text-[#090e0b] font-semibold tabular-nums font-numeric">
                        {formatCurrency(groupSubtotal, currency)}
                      </strong>
                    </span>
                    {groupSubtotal >= 5000 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-xs">warning</span>
                        €5k Cap Reached — Consider opening a new app
                      </span>
                    )}
                  </div>
                </div>

                {/* Ledger Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#c4c7c3]/80 text-xs font-semibold text-[#444845] tracking-wider uppercase bg-[#f5ede2]/40">
                        <th className={`px-4 sm:px-6 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Asset Name & Spec
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Category Class
                        </th>
                        <th
                          className={`px-3 sm:px-4 font-semibold text-right ${
                            isCompact ? 'py-2' : 'py-3'
                          }`}
                        >
                          Quantity
                        </th>
                        <th
                          className={`px-3 sm:px-4 font-semibold text-right ${
                            isCompact ? 'py-2' : 'py-3'
                          }`}
                        >
                          Live Unit Price
                        </th>
                        <th
                          className={`px-3 sm:px-4 font-semibold text-right ${
                            isCompact ? 'py-2' : 'py-3'
                          }`}
                        >
                          Position Value
                        </th>
                        <th
                          className={`px-3 sm:px-4 font-semibold text-right ${
                            isCompact ? 'py-2' : 'py-3'
                          }`}
                        >
                          Gain / Loss
                        </th>
                        <th className={`px-3 sm:px-4 font-semibold ${isCompact ? 'py-2' : 'py-3'}`}>
                          Shariah Status
                        </th>
                        <th
                          className={`px-4 sm:px-6 font-semibold text-right ${
                            isCompact ? 'py-2' : 'py-3'
                          }`}
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c4c7c3]/40 text-xs">
                      {groupItems.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-[#747874]">
                            No assets stored under this custody platform.
                          </td>
                        </tr>
                      ) : (
                        groupItems.map((item) => {
                          const posVal = item.quantity * item.unitPrice;
                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-[#faf3e7]/60 transition-colors group"
                            >
                              <td className={`px-4 sm:px-6 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                <div className="font-semibold text-[#090e0b] text-xs">{item.name}</div>
                                <div className="text-[11px] text-[#747874] mt-0.5">
                                  {item.tickerOrSpec}
                                </div>
                              </td>

                              <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f5ede2] text-[#1e1b15] rounded text-[11px] font-medium">
                                  {item.category}
                                </span>
                              </td>

                              <td
                                className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#090e0b] ${
                                  isCompact ? 'py-2' : 'py-3.5'
                                }`}
                              >
                                {formatNumber(item.quantity, item.quantity < 1 ? 4 : 0)}{' '}
                                {item.quantityUnit}
                              </td>

                              <td
                                className={`px-3 sm:px-4 text-right font-medium tabular-nums text-[#444845] ${
                                  isCompact ? 'py-2' : 'py-3.5'
                                }`}
                              >
                                {formatCurrency(item.unitPrice, currency)}
                              </td>

                              <td
                                className={`px-3 sm:px-4 text-right font-semibold tabular-nums text-[#090e0b] ${
                                  isCompact ? 'py-2' : 'py-3.5'
                                }`}
                              >
                                {formatCurrency(posVal, currency)}
                              </td>

                              <td
                                className={`px-3 sm:px-4 text-right font-semibold tabular-nums text-[#3a674f] ${
                                  isCompact ? 'py-2' : 'py-3.5'
                                }`}
                              >
                                +{formatCurrency(item.gainLoss, currency)}
                              </td>

                              <td className={`px-3 sm:px-4 ${isCompact ? 'py-2' : 'py-3.5'}`}>
                                {renderComplianceBadge(item)}
                              </td>

                              <td
                                className={`px-4 sm:px-6 text-right ${
                                  isCompact ? 'py-2' : 'py-3.5'
                                }`}
                              >
                                <div className="flex items-center justify-end gap-1 text-[#444845]">
                                  <button
                                    onClick={() => onOpenRecalculateModal(item)}
                                    className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                    title="Recalculate live value"
                                  >
                                    <span className="material-symbols-outlined text-base">
                                      calculate
                                    </span>
                                  </button>
                                  <button
                                    onClick={() => onOpenEditModal(item)}
                                    className="p-1 hover:text-[#090e0b] hover:bg-[#efe7dc] rounded transition-colors"
                                    title="Edit details"
                                  >
                                    <span className="material-symbols-outlined text-base">
                                      edit_note
                                    </span>
                                  </button>
                                  <button
                                    onClick={() => onDeleteHolding(item.id)}
                                    className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded transition-colors"
                                    title="Delete holding"
                                  >
                                    <span className="material-symbols-outlined text-base">
                                      delete
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

                {/* Custom / unknown platforms */}
                {customPlatforms.map((platform) => {
                  const groupItems = holdings.filter((h) => h.custody === platform);
                  const groupSubtotal = groupItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
                  return (
                    <div key={platform} className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
                      <div className="bg-[#faf3e7] px-4 sm:px-6 py-3.5 border-b border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#090e0b]">account_balance</span>
                          <h2 className="text-base sm:text-lg font-semibold text-[#090e0b] font-headline">{platform}</h2>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-[#444845]">{groupItems.length} holdings</span>
                          <span className="text-[#444845]">Subtotal: <strong className="text-[#090e0b] tabular-nums">{formatCurrency(groupSubtotal, currency)}</strong></span>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#c4c7c3]/80 text-xs font-semibold text-[#444845] tracking-wider uppercase bg-[#f5ede2]/40">
                              <th className="px-4 sm:px-6 py-3 font-semibold">Asset Name & Spec</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold">Category</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Quantity</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Unit Price</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Value</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold text-right">Gain / Loss</th>
                              <th className="px-3 sm:px-4 py-3 font-semibold">Shariah</th>
                              <th className="px-4 sm:px-6 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#c4c7c3]/40 text-xs">
                            {groupItems.map((item) => (
                              <tr key={item.id} className="hover:bg-[#faf3e7]/60 transition-colors">
                                <td className="px-4 sm:px-6 py-3.5"><div className="font-semibold text-[#090e0b]">{item.name}</div><div className="text-[11px] text-[#747874] mt-0.5">{item.tickerOrSpec}</div></td>
                                <td className="px-3 sm:px-4 py-3.5"><span className="inline-flex items-center px-2 py-0.5 bg-[#f5ede2] text-[#1e1b15] rounded text-[11px] font-medium">{item.category}</span></td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums">{item.quantity} {item.quantityUnit}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums text-[#444845]">{formatCurrency(item.unitPrice, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right font-semibold tabular-nums">{formatCurrency(item.quantity * item.unitPrice, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5 text-right tabular-nums text-[#3a674f]">+{formatCurrency(item.gainLoss, currency)}</td>
                                <td className="px-3 sm:px-4 py-3.5">{renderComplianceBadge(item)}</td>
                                <td className="px-4 sm:px-6 py-3.5 text-right">
                                  <div className="flex items-center justify-end gap-1 text-[#444845]">
                                    <button onClick={() => onOpenEditModal(item)} className="p-1 hover:bg-[#efe7dc] rounded"><span className="material-symbols-outlined text-base">edit_note</span></button>
                                    <button onClick={() => onDeleteHolding(item.id)} className="p-1 hover:text-[#ba1a1a] hover:bg-red-50 rounded"><span className="material-symbols-outlined text-base">delete</span></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()
        )}
      </div>
    </div>
  );
};
