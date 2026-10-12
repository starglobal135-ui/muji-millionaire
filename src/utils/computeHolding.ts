/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure computation layer — derives display values from raw facts + live prices.
 *
 * WHY THIS EXISTS
 * ───────────────
 * The original app stored `gainLoss` as a database field. When the live price
 * changed (price sync), `unitPrice` was updated but `gainLoss` was left stale,
 * producing incorrect P&L figures. This file fixes that structurally:
 *
 *   STORED (in Google Sheets):
 *     quantity, buyPrice, buyDate, fees  ← raw facts, immutable
 *
 *   DERIVED (computed here every render, NEVER stored):
 *     unitPrice  = livePrice ?? buyPrice
 *     currentValue = unitPrice × quantity
 *     gainLoss   = (livePrice − buyPrice) × quantity − fees
 *     isZakatable = category !== 'Real Estate / Land'
 *
 * This makes stale values structurally impossible.
 */

import { RawHolding, LivePriceInfo } from '../api/sheetsApi';
import { HoldingItem } from '../types';

/**
 * Derive a full HoldingItem from stored raw facts + an optional live price.
 *
 * @param raw        The row as stored in Google Sheets (no derived values).
 * @param priceInfo  The live price from the Prices sheet (may be undefined if
 *                   the price feed hasn't picked up this ticker yet).
 */
export function computeHolding(
  raw: RawHolding,
  priceInfo: LivePriceInfo | undefined
): HoldingItem {
  // 1. Resolve the current unit price
  //    Priority: live price from Prices sheet → user's manually entered buyPrice → 0
  const livePrice = priceInfo?.price ?? raw.buyPrice ?? 0;

  // 2. Gain / Loss
  //    Only meaningful when we have a buy price to compare against.
  let gainLoss = 0;
  if (raw.buyPrice !== undefined && raw.buyPrice > 0) {
    gainLoss = (livePrice - raw.buyPrice) * raw.quantity - (raw.fees ?? 0);
  }

  // 3. Zakat eligibility
  //    Real estate / land is generally not part of the zakatable base in most
  //    AAOIFI interpretations (it's a personal asset, not trade stock).
  const isZakatable = raw.category !== 'Real Estate / Land';

  // 4. Human-readable "last updated" string
  let lastUpdated: string | undefined;
  if (priceInfo?.updatedAt) {
    try {
      const d = new Date(priceInfo.updatedAt);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMin = Math.round(diffMs / 60_000);
      if (diffMin < 1) lastUpdated = 'Just now';
      else if (diffMin < 60) lastUpdated = `${diffMin}m ago`;
      else {
        const diffH = Math.floor(diffMin / 60);
        if (diffH < 24) lastUpdated = `${diffH}h ago`;
        else lastUpdated = d.toLocaleDateString();
      }
    } catch {
      lastUpdated = priceInfo.updatedAt;
    }
  } else {
    lastUpdated = raw.buyDate ? `Bought ${raw.buyDate}` : 'Manual';
  }

  return {
    // ── Identity & metadata ──────────────────────────────────────────────
    id: raw.id,
    name: raw.name,
    ticker: raw.ticker,
    tickerOrSpec: raw.tickerOrSpec,
    category: raw.category,
    custody: raw.custody,

    // ── Quantity (raw, never derived) ────────────────────────────────────
    quantity: raw.quantity,
    quantityUnit: raw.quantityUnit,

    // ── DERIVED price & P&L ──────────────────────────────────────────────
    unitPrice: +livePrice.toFixed(6),
    gainLoss: +gainLoss.toFixed(2),

    // ── Compliance ───────────────────────────────────────────────────────
    complianceStatus: raw.complianceStatus,
    purifyDivsPercentage: raw.purifyDivsPercentage,
    debtToEquity: raw.debtToEquity,
    isZakatable,

    // ── Transaction history (raw) ─────────────────────────────────────────
    buyPrice: raw.buyPrice,
    buyDate: raw.buyDate,
    fees: raw.fees,

    // ── Meta ─────────────────────────────────────────────────────────────
    notes: raw.notes,
    lastUpdated,
    priceSource: priceInfo?.source ?? 'Manual',
  };
}

/**
 * Derive all HoldingItems from the full rawHoldings array and prices map.
 * This is called in a useMemo — runs on every price update automatically.
 */
export function computeAllHoldings(
  rawHoldings: RawHolding[],
  prices: Record<string, LivePriceInfo>
): HoldingItem[] {
  return rawHoldings.map((raw) => {
    // Look up by ticker first, fall back to tickerOrSpec
    const key = raw.ticker ?? raw.tickerOrSpec;
    const priceInfo = prices[key] ?? prices[raw.tickerOrSpec] ?? prices[raw.name];
    return computeHolding(raw, priceInfo);
  });
}
