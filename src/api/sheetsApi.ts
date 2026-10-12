/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Frontend API layer that talks to the Google Apps Script Web App.
 *
 * Architecture notes:
 *  - GET requests: ?action=xxx (no CORS preflight needed)
 *  - POST requests: Content-Type: text/plain;charset=utf-8 with JSON body
 *    (avoids CORS preflight — Apps Script doPost receives via e.postData.contents)
 *
 * IMPORTANT: Apps Script follows redirects but fetch() does NOT follow cross-origin
 * redirects. The Web App URL must NOT end with /exec — it must be the final URL
 * (usually looks like https://script.google.com/macros/s/<ID>/exec — that IS correct).
 */

import { APPS_SCRIPT_URL } from '../config';
import { AssetCategory, CustodyPlatform, ShariahCompliance } from '../types';

// ─── Raw shape from the Sheets backend ─────────────────────────────────────
// Only facts that are actually stored in Google Sheets.
// Derived values (unitPrice, gainLoss, currentValue, isZakatable) are NEVER stored.
export interface RawHolding {
  id: string;
  name: string;
  ticker?: string;
  tickerOrSpec: string;
  category: AssetCategory;
  custody: CustodyPlatform;
  quantity: number;
  quantityUnit: string;
  complianceStatus: ShariahCompliance;
  purifyDivsPercentage?: number;
  debtToEquity?: number;
  buyPrice?: number;
  buyDate?: string;
  fees?: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LivePriceInfo {
  price: number;
  updatedAt: string;
  source: string; // 'CoinGecko' | 'MetalPriceAPI' | 'FMP' | 'Manual' | 'Fixed'
}

export interface AllData {
  holdings: RawHolding[];
  prices: Record<string, LivePriceInfo>;
  categories: string[];
  platforms: string[];
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildUrl(params: Record<string, string>): string {
  const url = new URL(APPS_SCRIPT_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}

/** Simple GET request — Apps Script doGet(e) */
async function get<T>(params: Record<string, string>): Promise<T> {
  const url = buildUrl(params);
  const resp = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
  });
  if (!resp.ok) {
    throw new Error(`Sheets API GET error: ${resp.status} ${resp.statusText}`);
  }
  const data = await resp.json();
  if (data.error) {
    throw new Error(`Sheets API error: ${data.error}`);
  }
  return data as T;
}

/** POST request using text/plain to avoid CORS preflight — Apps Script doPost(e) */
async function post<T>(body: object): Promise<T> {
  const resp = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    // text/plain is a "simple" Content-Type → no preflight OPTIONS request
    // Apps Script receives body via e.postData.contents
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
    redirect: 'follow',
  });
  if (!resp.ok) {
    throw new Error(`Sheets API POST error: ${resp.status} ${resp.statusText}`);
  }
  const data = await resp.json();
  if (data.error) {
    throw new Error(`Sheets API error: ${data.error}`);
  }
  return data as T;
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Fetch all holdings + all live prices in a single round-trip.
 * Called once on app mount.
 */
export async function getAllData(): Promise<AllData> {
  const raw = await get<{
    holdings: Record<string, string | number>[];
    prices: Record<string, { price: number; updatedAt: string; source: string }>;
    categories?: string[];
    platforms?: string[];
  }>({ action: 'getAll' });

  return {
    holdings: raw.holdings.map(parseRawHolding),
    prices: raw.prices as Record<string, LivePriceInfo>,
    categories: raw.categories ?? [],
    platforms: raw.platforms ?? [],
  };
}

/**
 * Fetch only the prices map (used when the user clicks "Sync Live Prices").
 * Cheaper than getAllData since it skips re-fetching the holdings list.
 */
export async function getPrices(): Promise<Record<string, LivePriceInfo>> {
  const raw = await get<{
    prices: Record<string, { price: number; updatedAt: string; source: string }>;
  }>({ action: 'getPrices' });
  return raw.prices as Record<string, LivePriceInfo>;
}

/**
 * Add a new holding.
 * @param holding   The raw facts to store (no derived values).
 * @param initialPrice  The price entered by the user in the Add Modal.
 *                      This is written to the Prices sheet immediately so
 *                      the holding displays correctly before the 15-min
 *                      price trigger runs.
 * @returns The new holding's generated id.
 */
export async function addHolding(
  holding: Omit<RawHolding, 'id' | 'createdAt' | 'updatedAt'>,
  initialPrice?: number
): Promise<string> {
  const result = await post<{ success: boolean; id: string }>({
    action: 'addHolding',
    holdings: holding,
    initialPrice: initialPrice ?? null,
  });
  return result.id;
}

/**
 * Update an existing holding's raw facts.
 * @param id       The holding id (e.g. "asset-1728123456789")
 * @param updates  Partial raw fields to merge.
 */
export async function updateHolding(
  id: string,
  updates: Partial<Omit<RawHolding, 'id' | 'createdAt'>>
): Promise<void> {
  await post<{ success: boolean }>({
    action: 'updateHolding',
    id,
    holdings: updates,
  });
}

/**
 * Delete a holding by id.
 */
export async function deleteHolding(id: string): Promise<void> {
  await post<{ success: boolean }>({
    action: 'deleteHolding',
    id,
  });
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function addCategory(name: string): Promise<void> {
  await post<{ success: boolean }>({ action: 'addCategory', name });
}

export async function deleteCategory(name: string): Promise<void> {
  await post<{ success: boolean }>({ action: 'deleteCategory', name });
}

// ─── Platforms ───────────────────────────────────────────────────────────────

export async function addPlatform(name: string): Promise<void> {
  await post<{ success: boolean }>({ action: 'addPlatform', name });
}

export async function deletePlatform(name: string): Promise<void> {
  await post<{ success: boolean }>({ action: 'deletePlatform', name });
}

// ─── Row parser ──────────────────────────────────────────────────────────────

/** Normalize a raw Sheets row (all strings) into a typed RawHolding. */
function parseRawHolding(row: Record<string, string | number>): RawHolding {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    ticker: row.ticker ? String(row.ticker) : undefined,
    tickerOrSpec: String(row.tickerOrSpec ?? ''),
    category: (row.category as AssetCategory) ?? 'Cash',
    custody: (row.custody as CustodyPlatform) ?? 'N26',
    quantity: Number(row.quantity ?? 0),
    quantityUnit: String(row.quantityUnit ?? 'units'),
    complianceStatus: (row.complianceStatus as ShariahCompliance) ?? 'Halal',
    purifyDivsPercentage: row.purifyDivsPercentage
      ? Number(row.purifyDivsPercentage)
      : undefined,
    debtToEquity: row.debtToEquity ? Number(row.debtToEquity) : undefined,
    buyPrice: row.buyPrice ? Number(row.buyPrice) : undefined,
    buyDate: row.buyDate ? String(row.buyDate) : undefined,
    fees: row.fees ? Number(row.fees) : undefined,
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: row.createdAt ? String(row.createdAt) : undefined,
    updatedAt: row.updatedAt ? String(row.updatedAt) : undefined,
  };
}
