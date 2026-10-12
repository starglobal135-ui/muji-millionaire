export type AssetCategory = string;
export type CustodyPlatform = string;

export type ShariahCompliance =
  | 'Halal Approved'
  | '100% Shariah Compliant'
  | 'Halal Approved (Spot)'
  | 'Halal'
  | 'Purify Divs'
  | 'Screened Compliant';

export interface HoldingItem {
  id: string;
  name: string;
  /** Canonical symbol used for cross-platform aggregation (e.g. 'AAPL', 'BTC', 'HIWO') */
  ticker?: string;
  tickerOrSpec: string;
  category: AssetCategory;
  custody: CustodyPlatform;
  quantity: number;
  quantityUnit: string;
  unitPrice: number;
  gainLoss: number;
  complianceStatus: ShariahCompliance;
  purifyDivsPercentage?: number;
  debtToEquity?: number;
  isZakatable: boolean;
  notes?: string;
  lastUpdated?: string;
  /** Original purchase price per unit */
  buyPrice?: number;
  /** Purchase date, e.g. "15/06/2025" */
  buyDate?: string;
  /** Total fees/commission paid at purchase */
  fees?: number;
  /** Price data source: 'CoinGecko' | 'MetalPriceAPI' | 'FMP' | 'Manual' | 'Fixed' */
  priceSource?: string;
}

export type Currency = 'EUR' | 'USD' | 'GBP';

export type NavigationTab = 'portfolio' | 'holdings' | 'purification' | 'audit';

export type ViewGrouping = 'category' | 'platform' | 'asset';

/** One aggregated row in the "By Asset" view — combines all platform tranches */
export interface AggregatedHolding {
  /** Aggregation key: ticker symbol or asset name */
  ticker: string;
  /** Display name with tranche suffix removed */
  name: string;
  category: AssetCategory;
  complianceStatus: ShariahCompliance;
  purifyDivsPercentage?: number;
  isZakatable: boolean;
  quantityUnit: string;
  /** Live market price — same across platforms for the same asset */
  unitPrice: number;
  totalQuantity: number;
  totalValue: number;
  totalGainLoss: number;
  /** Per-platform breakdown rows */
  platforms: {
    custody: CustodyPlatform;
    quantity: number;
    value: number;
    gainLoss: number;
    /** Original HoldingItem id — used for Edit / Delete actions */
    holdingId: string;
  }[];
}

export type ViewDensity = 'standard' | 'compact';
