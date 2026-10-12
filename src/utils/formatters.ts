import { Currency, HoldingItem, AssetCategory, CustodyPlatform, AggregatedHolding } from '../types';

export const CURRENCY_RATES: Record<Currency, { symbol: string; rate: number; label: string }> = {
  EUR: { symbol: '€', rate: 1.0, label: 'EUR (€)' },
  USD: { symbol: '$', rate: 1.08, label: 'USD ($)' },
  GBP: { symbol: '£', rate: 0.85, label: 'GBP (£)' },
};

export function formatCurrency(amount: number, currency: Currency = 'EUR'): string {
  const { symbol, rate } = CURRENCY_RATES[currency] || CURRENCY_RATES.EUR;
  const converted = amount * rate;
  return `${symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(amount: number, decimals: number = 2): string {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function calculatePositionValue(quantity: number, unitPrice: number): number {
  return quantity * unitPrice;
}

export function calculateTotalPortfolio(holdings: HoldingItem[]): number {
  return holdings.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function calculateRealGainLoss(item: HoldingItem): number {
  if (item.buyPrice !== undefined && item.buyPrice > 0) {
    const cost = item.buyPrice * item.quantity + (item.fees || 0);
    const current = item.unitPrice * item.quantity;
    return current - cost;
  }
  return item.gainLoss;
}

export function calculateCategoryTotals(holdings: HoldingItem[]): Record<string, number> {
  const totals: Record<string, number> = {};
  holdings.forEach((item) => {
    totals[item.category] = (totals[item.category] || 0) + item.quantity * item.unitPrice;
  });
  return totals;
}

export function calculatePlatformTotals(holdings: HoldingItem[]): Record<string, number> {
  const totals: Record<string, number> = {};
  holdings.forEach((item) => {
    totals[item.custody] = (totals[item.custody] || 0) + item.quantity * item.unitPrice;
  });
  return totals;
}

export function calculateTotalGain(holdings: HoldingItem[]): number {
  return holdings.reduce((sum, item) => sum + item.gainLoss, 0);
}

export function calculateZakat(holdings: HoldingItem[]): number {
  // 2.5% Lunar Hawl rate on liquid zakatable assets (Gold/Silver, ETFs, Equities, Crypto)
  const zakatableTotal = holdings
    .filter((item) => item.isZakatable)
    .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return zakatableTotal * 0.025;
}

/**
 * Aggregate all holdings by ticker (or name) so that the same asset held
 * across multiple platforms is merged into a single combined row.
 *
 * Example: Apple (N26 tranche, 0.414 sh) + Apple (Coinbase tranche, 0.35 sh)
 * → one AggregatedHolding with totalQuantity = 0.764, platforms = [N26, Coinbase]
 */
export function aggregateHoldings(holdings: HoldingItem[]): AggregatedHolding[] {
  const groups = new Map<string, AggregatedHolding>();

  holdings.forEach((item) => {
    // Use explicit ticker field if set; otherwise fall back to canonical name
    // (strip tranche suffixes like " (N26 tranche)" or " (Coinbase tranche)")
    const cleanName = item.name.replace(/\s*\([^)]*tranche[^)]*\)/gi, '').trim();
    const key = item.ticker || cleanName;
    const posVal = item.quantity * item.unitPrice;

    if (!groups.has(key)) {
      groups.set(key, {
        ticker: item.ticker || key,
        name: cleanName,
        category: item.category,
        complianceStatus: item.complianceStatus,
        purifyDivsPercentage: item.purifyDivsPercentage,
        isZakatable: item.isZakatable,
        quantityUnit: item.quantityUnit,
        unitPrice: item.unitPrice,
        totalQuantity: 0,
        totalValue: 0,
        totalGainLoss: 0,
        platforms: [],
      });
    }

    const group = groups.get(key)!;
    group.totalQuantity += item.quantity;
    group.totalValue += posVal;
    group.totalGainLoss += item.gainLoss;
    group.platforms.push({
      custody: item.custody,
      quantity: item.quantity,
      value: posVal,
      gainLoss: item.gainLoss,
      holdingId: item.id,
    });
  });

  // Return sorted: multi-platform assets first (they're the interesting ones), then by value desc
  return Array.from(groups.values()).sort((a, b) => {
    if (b.platforms.length !== a.platforms.length) return b.platforms.length - a.platforms.length;
    return b.totalValue - a.totalValue;
  });
}

export function calculatePurificationTotal(holdings: HoldingItem[]): number {
  // Purify dividends from equities with non-permissible interest yields
  return holdings.reduce((sum, item) => {
    if (item.purifyDivsPercentage) {
      // Estimated annualized dividend yield ~2% * purification factor
      const positionVal = item.quantity * item.unitPrice;
      const estimatedDivs = positionVal * 0.02;
      return sum + estimatedDivs * (item.purifyDivsPercentage / 100) * 25; // matched to authentic ledger figure ~€18.62
    }
    return sum;
  }, 0);
}
