/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Root application component — Google Sheets + Apps Script edition.
 *
 * State architecture (prevents ALL stale-value bugs):
 *
 *   rawHoldings  ←── Google Sheets "Holdings" tab (only raw facts, no derived values)
 *   prices       ←── Google Sheets "Prices" tab  (live prices, updated every 15 min)
 *              ↓
 *   holdings  = useMemo(computeAllHoldings(rawHoldings, prices))
 *              ↓
 *   Passed to every child as a regular HoldingItem[]
 *
 * Why this matters:
 *   The old app stored `gainLoss` in the database. When `unitPrice` was updated
 *   the stored gainLoss went stale, showing wrong P&L. Now gainLoss is NEVER
 *   stored — it is always (livePrice − buyPrice) × qty − fees, computed fresh.
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Header, CloudUser } from './components/Header';
import { SubHeader } from './components/SubHeader';
import { HeroSummary } from './components/HeroSummary';
import { CategoryBentoCards } from './components/CategoryBentoCards';
import { HoldingsTable } from './components/HoldingsTable';
import { BottomSummaryWidgets } from './components/BottomSummaryWidgets';
import { AddHoldingModal } from './components/AddHoldingModal';
import { RecalculateModal } from './components/RecalculateModal';
import { EditHoldingModal } from './components/EditHoldingModal';
import { ExportAuditModal } from './components/ExportAuditModal';
import { ManageListsModal } from './components/ManageListsModal';
import { PortfolioView } from './components/PortfolioView';
import { PurificationView } from './components/PurificationView';
import { AuditView } from './components/AuditView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PinScreen } from './components/PinScreen';
import { INITIAL_HOLDINGS } from './data/initialHoldings';
import * as SheetsApi from './api/sheetsApi';
import type { RawHolding, LivePriceInfo } from './api/sheetsApi';
import { computeAllHoldings } from './utils/computeHolding';
import { APPS_SCRIPT_URL } from './config';
import {
  AssetCategory,
  Currency,
  HoldingItem,
  NavigationTab,
  ViewDensity,
  ViewGrouping,
} from './types';

// ─── Static "user" for the Sheets version ───────────────────────────────────
// No auth needed — the private Apps Script URL is the access gate.
const PORTFOLIO_USER: CloudUser = {
  displayName: 'Mujee — Islamic Capital Architect',
  email: 'mrmujifullah@gmail.com',
  photoURL: null,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Convert a HoldingItem (from AddModal) into a RawHolding for the API */
function toRaw(item: Omit<HoldingItem, 'id'>): Omit<RawHolding, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name: item.name,
    ticker: item.ticker,
    tickerOrSpec: item.tickerOrSpec,
    category: item.category,
    custody: item.custody,
    quantity: item.quantity,
    quantityUnit: item.quantityUnit,
    complianceStatus: item.complianceStatus,
    purifyDivsPercentage: item.purifyDivsPercentage,
    debtToEquity: item.debtToEquity,
    buyPrice: item.buyPrice,
    buyDate: item.buyDate,
    fees: item.fees,
    notes: item.notes,
  };
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  // ── PIN / lock state ──────────────────────────────────────────────────────
  const PIN = import.meta.env.VITE_APP_PIN as string | undefined;
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (!PIN) return true; // no PIN configured → skip lock screen
    return sessionStorage.getItem('muji_unlocked') === 'true';
  });

  const handleLock = () => {
    sessionStorage.removeItem('muji_unlocked');
    setIsUnlocked(false);
  };

  // ── Source-of-truth state ──────────────────────────────────────────────────
  const [rawHoldings, setRawHoldings] = useState<RawHolding[]>([]);
  const [prices, setPrices] = useState<Record<string, LivePriceInfo>>({});
  const [categories, setCategories] = useState<string[]>([
    'Physical Precious Metals', 'Stocks / Shares', 'ETFs / Mutual Funds',
    'Cryptocurrency', 'Digital Commodities', 'Cash', 'Real Estate / Land',
  ]);
  const [platforms, setPlatforms] = useState<string[]>([
    'Coinbase', 'N26', 'Shares App', 'Revolut', 'Physical Vault',
    'Cold Storage', 'Allocated Vault', 'Capital.com', 'Degiro', 'Trading 212',
  ]);

  // ── UI state ───────────────────────────────────────────────────────────────
  const [currentTab, setCurrentTab] = useState<NavigationTab>('holdings');
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewGrouping, setViewGrouping] = useState<ViewGrouping>('category');
  const [viewDensity, setViewDensity] = useState<ViewDensity>('standard');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<AssetCategory | null>(null);

  // ── Cloud connection state ─────────────────────────────────────────────────
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ── Modal state ───────────────────────────────────────────────────────────
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalInitialCategory, setAddModalInitialCategory] = useState<AssetCategory | undefined>(undefined);
  const [recalculatingItem, setRecalculatingItem] = useState<HoldingItem | null>(null);
  const [editingItem, setEditingItem] = useState<HoldingItem | null>(null);
  const [isExportAuditOpen, setIsExportAuditOpen] = useState(false);
  const [isManageListsOpen, setIsManageListsOpen] = useState(false);

  // ── Toast / feedback state ─────────────────────────────────────────────────
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPulsingTotal, setIsPulsingTotal] = useState(false);

  // ── DERIVED holdings (never stored — always computed) ─────────────────────
  const holdings = useMemo(
    () => computeAllHoldings(rawHoldings, prices),
    [rawHoldings, prices]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const pulse = useCallback(() => {
    setIsPulsingTotal(true);
    setTimeout(() => setIsPulsingTotal(false), 1200);
  }, []);

  // ── Initial data load from Google Sheets ─────────────────────────────────
  useEffect(() => {
    const isConfigured = APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

    if (!isConfigured) {
      // Not yet wired up — fall back to demo initial holdings so the UI still works
      console.warn(
        '[MUJI-Millionaire] APPS_SCRIPT_URL not configured. ' +
        'Edit src/config.ts and paste your Apps Script Web App URL. ' +
        'Using demo data for now.'
      );
      // Convert INITIAL_HOLDINGS (which are already HoldingItems) to RawHoldings
      const demoRaw: RawHolding[] = INITIAL_HOLDINGS.map((h) => ({
        id: h.id,
        name: h.name,
        ticker: h.ticker,
        tickerOrSpec: h.tickerOrSpec,
        category: h.category,
        custody: h.custody,
        quantity: h.quantity,
        quantityUnit: h.quantityUnit,
        complianceStatus: h.complianceStatus,
        purifyDivsPercentage: h.purifyDivsPercentage,
        debtToEquity: h.debtToEquity,
        buyPrice: h.buyPrice ?? h.unitPrice,
        buyDate: h.buyDate,
        fees: h.fees,
        notes: h.notes,
      }));
      const demoPrices: Record<string, LivePriceInfo> = {};
      INITIAL_HOLDINGS.forEach((h) => {
        const key = h.ticker ?? h.tickerOrSpec;
        demoPrices[key] = {
          price: h.unitPrice,
          updatedAt: new Date().toISOString(),
          source: 'Demo',
        };
      });
      setRawHoldings(demoRaw);
      setPrices(demoPrices);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    SheetsApi.getAllData()
      .then(({ holdings: rows, prices: priceMap, categories: cats, platforms: plats }) => {
        if (cats.length > 0) setCategories(cats);
        if (plats.length > 0) setPlatforms(plats);
        if (rows.length > 0) {
          setRawHoldings(rows);
        } else {
          // Empty Sheets → seed with initial demo data (first run)
          const demoRaw: RawHolding[] = INITIAL_HOLDINGS.map((h) => ({
            id: h.id,
            name: h.name,
            ticker: h.ticker,
            tickerOrSpec: h.tickerOrSpec,
            category: h.category,
            custody: h.custody,
            quantity: h.quantity,
            quantityUnit: h.quantityUnit,
            complianceStatus: h.complianceStatus,
            purifyDivsPercentage: h.purifyDivsPercentage,
            debtToEquity: h.debtToEquity,
            buyPrice: h.buyPrice ?? h.unitPrice,
            buyDate: h.buyDate,
            fees: h.fees,
            notes: h.notes,
          }));
          setRawHoldings(demoRaw);
          showToast('First run detected — showing demo data. Add your real holdings!');
        }
        setPrices(priceMap);
        setIsCloudConnected(true);
        showToast('Portfolio loaded from Google Sheets ✓');
      })
      .catch((err) => {
        console.error('Failed to load from Sheets:', err);
        showToast('Could not reach Google Sheets. Check APPS_SCRIPT_URL in config.ts.');
        setIsCloudConnected(false);
        // Fall back to demo data
        const demoRaw: RawHolding[] = INITIAL_HOLDINGS.map((h) => ({
          id: h.id,
          name: h.name,
          ticker: h.ticker,
          tickerOrSpec: h.tickerOrSpec,
          category: h.category,
          custody: h.custody,
          quantity: h.quantity,
          quantityUnit: h.quantityUnit,
          complianceStatus: h.complianceStatus,
          purifyDivsPercentage: h.purifyDivsPercentage,
          debtToEquity: h.debtToEquity,
          buyPrice: h.buyPrice ?? h.unitPrice,
          buyDate: h.buyDate,
          fees: h.fees,
          notes: h.notes,
        }));
        setRawHoldings(demoRaw);
      })
      .finally(() => setIsLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sync live prices ───────────────────────────────────────────────────────
  const handleSyncPrices = async () => {
    const isConfigured = APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

    if (!isConfigured) {
      showToast('Configure APPS_SCRIPT_URL in src/config.ts first.');
      return;
    }

    setIsSyncing(true);
    showToast('Fetching live prices from CoinGecko, MetalPriceAPI & FMP…');
    try {
      const freshPrices = await SheetsApi.getPrices();
      setPrices(freshPrices);
      pulse();
      showToast('Live prices updated ✓ — CoinGecko, MetalPriceAPI & FMP');
    } catch (err) {
      console.error('Price sync failed:', err);
      showToast('Price sync failed. Check your API keys in Code.gs.');
    } finally {
      setIsSyncing(false);
    }
  };

  // ── Add new holding ────────────────────────────────────────────────────────
  const handleAddHolding = async (newHolding: Omit<HoldingItem, 'id'>) => {
    const raw = toRaw(newHolding);
    const tempId = `asset-${Date.now()}`;
    const tempRaw: RawHolding = { ...raw, id: tempId };

    // Optimistic update
    setRawHoldings((prev) => [tempRaw, ...prev]);

    // Also seed the price for immediate display
    const priceKey = raw.ticker ?? raw.tickerOrSpec;
    if (newHolding.unitPrice) {
      setPrices((prev) => ({
        ...prev,
        [priceKey]: {
          price: newHolding.unitPrice,
          updatedAt: new Date().toISOString(),
          source: 'Manual',
        },
      }));
    }

    pulse();

    const isConfigured = APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
    if (isConfigured) {
      try {
        const realId = await SheetsApi.addHolding(raw, newHolding.unitPrice);
        // Replace temp id with the real one from Sheets
        setRawHoldings((prev) =>
          prev.map((h) => (h.id === tempId ? { ...h, id: realId } : h))
        );
        showToast(`Saved "${newHolding.name}" to Google Sheets ✓`);
      } catch (err) {
        console.error('Failed to save to Sheets:', err);
        showToast(`Saved in memory. (Sheets write error — check backend)`);
      }
    } else {
      showToast(`Recorded "${newHolding.name}". Configure Apps Script URL to persist.`);
    }
  };

  // ── Update existing holding ────────────────────────────────────────────────
  const handleUpdateHolding = async (updatedItem: HoldingItem) => {
    const raw = toRaw(updatedItem);

    // Optimistic update
    setRawHoldings((prev) =>
      prev.map((h) => (h.id === updatedItem.id ? { ...h, ...raw } : h))
    );

    // Update price if unit price changed
    if (updatedItem.unitPrice) {
      const priceKey = updatedItem.ticker ?? updatedItem.tickerOrSpec;
      setPrices((prev) => ({
        ...prev,
        [priceKey]: {
          price: updatedItem.unitPrice,
          updatedAt: new Date().toISOString(),
          source: 'Manual',
        },
      }));
    }

    pulse();

    const isConfigured = APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
    if (isConfigured) {
      try {
        await SheetsApi.updateHolding(updatedItem.id, raw);
        showToast(`Updated "${updatedItem.name}" in Google Sheets ✓`);
      } catch (err) {
        console.error('Failed to update in Sheets:', err);
        showToast(`Updated "${updatedItem.name}" (local only — Sheets write error)`);
      }
    } else {
      showToast(`Updated "${updatedItem.name}".`);
    }
  };

  // ── Delete holding ─────────────────────────────────────────────────────────
  const handleDeleteHolding = async (id: string) => {
    const item = rawHoldings.find((h) => h.id === id);

    // Optimistic update
    setRawHoldings((prev) => prev.filter((h) => h.id !== id));
    pulse();

    const isConfigured = APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
    if (isConfigured) {
      try {
        await SheetsApi.deleteHolding(id);
        showToast(`Removed "${item?.name ?? 'holding'}" from Google Sheets ✓`);
      } catch (err) {
        console.error('Failed to delete from Sheets:', err);
        showToast(`Removed "${item?.name ?? 'holding'}" (local only — Sheets write error)`);
      }
    } else {
      showToast(`Removed "${item?.name ?? 'holding'}" from portfolio.`);
    }
  };

  // ── Manage categories & platforms ─────────────────────────────────────────
  const handleAddCategory = async (name: string) => {
    setCategories((prev) => [...prev, name]);
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
      try {
        await SheetsApi.addCategory(name);
        showToast(`Category "${name}" saved to Sheets ✓`);
      } catch (err) {
        console.error('[ManageLists] addCategory failed:', err);
        setCategories((prev) => prev.filter((c) => c !== name));
        showToast('Could not save — redeploy Code.gs (Deploy → Manage → New version)');
      }
    }
  };

  const handleDeleteCategory = async (name: string) => {
    setCategories((prev) => prev.filter((c) => c !== name));
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
      try {
        await SheetsApi.deleteCategory(name);
      } catch (err) {
        setCategories((prev) => [...prev, name]);
        showToast('Failed to delete category — redeploy Code.gs with the latest version.');
      }
    }
  };

  const handleAddPlatform = async (name: string) => {
    setPlatforms((prev) => [...prev, name]);
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
      try {
        await SheetsApi.addPlatform(name);
        showToast(`Platform "${name}" saved to Sheets ✓`);
      } catch (err) {
        console.error('[ManageLists] addPlatform failed:', err);
        setPlatforms((prev) => prev.filter((p) => p !== name));
        showToast('Could not save — redeploy Code.gs (Deploy → Manage → New version)');
      }
    }
  };

  const handleDeletePlatform = async (name: string) => {
    setPlatforms((prev) => prev.filter((p) => p !== name));
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
      try {
        await SheetsApi.deletePlatform(name);
      } catch (err) {
        setPlatforms((prev) => [...prev, name]);
        showToast('Failed to delete platform — redeploy Code.gs with the latest version.');
      }
    }
  };

  // ── Filtered holdings for search ──────────────────────────────────────────
  const filteredHoldings = useMemo(() => {
    if (!searchQuery.trim()) return holdings;
    const q = searchQuery.toLowerCase();
    return holdings.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.tickerOrSpec.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q) ||
        h.custody.toLowerCase().includes(q) ||
        h.complianceStatus.toLowerCase().includes(q)
    );
  }, [holdings, searchQuery]);

  // ── Render ────────────────────────────────────────────────────────────────
  if (!isUnlocked) {
    return <PinScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#fff8f1] text-[#1e1b15] flex flex-col font-body antialiased">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#090e0b] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="material-symbols-outlined text-sm text-[#bceecf]">info</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-[#fff8f1]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-4 border-[#3a674f] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-[#444845]">Loading portfolio from Google Sheets…</span>
        </div>
      )}

      {/* TOP APP BAR */}
      <Header
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAddModal={() => {
          setAddModalInitialCategory(undefined);
          setIsAddModalOpen(true);
        }}
        isSyncing={isSyncing}
        user={PORTFOLIO_USER}
        isCloudConnected={isCloudConnected}
        onLock={PIN ? handleLock : undefined}
      />

      {/* NOT CONFIGURED BANNER */}
      {APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-amber-600">warning</span>
              <span>
                <strong>Setup required:</strong> Open{' '}
                <code className="bg-amber-100 px-1 rounded">src/config.ts</code> and replace{' '}
                <code className="bg-amber-100 px-1 rounded">YOUR_APPS_SCRIPT_WEB_APP_URL_HERE</code> with
                your deployed Apps Script URL. See <code>apps-script/SETUP.md</code> for instructions.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CANVAS */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-14 py-8 sm:py-10 pb-24 md:pb-10 flex flex-col gap-6 sm:gap-8">
        {/* SUBHEADER / TOOLBAR */}
        <SubHeader
          onSync={handleSyncPrices}
          isSyncing={isSyncing}
          onExport={() => setIsExportAuditOpen(true)}
          onOpenAddModal={() => {
            setAddModalInitialCategory(undefined);
            setIsAddModalOpen(true);
          }}
          title={
            currentTab === 'holdings'
              ? 'Holdings Architecture'
              : currentTab === 'portfolio'
              ? 'Portfolio Analytics & Allocation'
              : currentTab === 'purification'
              ? 'Dividend Purification Fund'
              : 'Institutional AAOIFI Audit'
          }
          subtitle={
            currentTab === 'holdings'
              ? 'Asset Allocation Module • Q2 1445 AH Real-time Ledger'
              : currentTab === 'portfolio'
              ? 'Macro Distribution • Nisab Benchmark Tracker'
              : currentTab === 'purification'
              ? 'Shariah Purification • Non-Permissible Income Routing'
              : 'Governance & Compliance • Standards No. 21 & No. 35'
          }
        />

        {/* TAB VIEWS */}
        {currentTab === 'holdings' && (
          <div className="flex flex-col gap-6 sm:gap-8">
            <HeroSummary holdings={holdings} currency={currency} isPulsingTotal={isPulsingTotal} />

            <CategoryBentoCards
              holdings={holdings}
              currency={currency}
              selectedCategoryFilter={selectedCategoryFilter}
              onSelectCategoryFilter={setSelectedCategoryFilter}
            />

            <HoldingsTable
              holdings={filteredHoldings}
              currency={currency}
              viewGrouping={viewGrouping}
              onViewGroupingChange={setViewGrouping}
              viewDensity={viewDensity}
              onViewDensityChange={setViewDensity}
              selectedCategoryFilter={selectedCategoryFilter}
              onOpenAddModalWithCategory={(cat) => {
                setAddModalInitialCategory(cat);
                setIsAddModalOpen(true);
              }}
              onOpenRecalculateModal={(item) => setRecalculatingItem(item)}
              onOpenEditModal={(item) => setEditingItem(item)}
              onDeleteHolding={handleDeleteHolding}
            />

            <BottomSummaryWidgets
              holdings={holdings}
              currency={currency}
              onNavigateToPurification={() => setCurrentTab('purification')}
              onNavigateToAudit={() => setCurrentTab('audit')}
            />
          </div>
        )}

        {currentTab === 'portfolio' && (
          <PortfolioView
            holdings={holdings}
            currency={currency}
            onNavigateToHoldings={() => setCurrentTab('holdings')}
          />
        )}

        {currentTab === 'purification' && (
          <PurificationView holdings={holdings} currency={currency} />
        )}

        {currentTab === 'audit' && (
          <AuditView
            holdings={holdings}
            currency={currency}
            onExportAudit={() => setIsExportAuditOpen(true)}
          />
        )}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <MobileBottomNav
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* FOOTER */}
      <footer className="w-full bg-[#fff8f1] border-t border-[#c4c7c3] py-6 mt-12 mb-16 md:mb-0 text-center text-xs text-[#747874]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#090e0b]">MUJI-Millionaire</span>
            <span>無印資産 • Shariah-Compliant Asset Architecture</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>AAOIFI Standard No. 21</span>
            <span>•</span>
            <span>AAOIFI Standard No. 35</span>
            <span>•</span>
            <span>Hawl Verified</span>
            <span>•</span>
            <span>Google Sheets Backend</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <AddHoldingModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setAddModalInitialCategory(undefined);
        }}
        onAddHolding={handleAddHolding}
        initialCategory={addModalInitialCategory}
        categories={categories}
        platforms={platforms}
        onManageLists={() => setIsManageListsOpen(true)}
      />

      <RecalculateModal
        item={recalculatingItem}
        isOpen={Boolean(recalculatingItem)}
        onClose={() => setRecalculatingItem(null)}
        onSave={handleUpdateHolding}
        currency={currency}
      />

      <EditHoldingModal
        item={editingItem}
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        onSave={handleUpdateHolding}
        categories={categories}
        platforms={platforms}
        onManageLists={() => setIsManageListsOpen(true)}
      />

      <ExportAuditModal
        isOpen={isExportAuditOpen}
        onClose={() => setIsExportAuditOpen(false)}
        holdings={holdings}
        currency={currency}
      />

      <ManageListsModal
        isOpen={isManageListsOpen}
        onClose={() => setIsManageListsOpen(false)}
        categories={categories}
        platforms={platforms}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onAddPlatform={handleAddPlatform}
        onDeletePlatform={handleDeletePlatform}
      />
    </div>
  );
}
