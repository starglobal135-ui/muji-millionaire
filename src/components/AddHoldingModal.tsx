import React, { useState, useEffect, useRef } from 'react';
import { AssetCategory, CustodyPlatform, HoldingItem, ShariahCompliance } from '../types';
import { formatCurrency } from '../utils/formatters';
import { APPS_SCRIPT_URL } from '../config';

interface AddHoldingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddHolding: (holding: Omit<HoldingItem, 'id'>) => void;
  initialCategory?: AssetCategory;
  categories?: string[];
  platforms?: string[];
  onManageLists?: () => void;
}

const DEFAULT_CATEGORIES = [
  'Physical Precious Metals', 'Stocks / Shares', 'ETFs / Mutual Funds',
  'Cryptocurrency', 'Digital Commodities', 'Cash', 'Real Estate / Land',
];
const DEFAULT_PLATFORMS = [
  'Coinbase', 'N26', 'Shares App', 'Revolut', 'Physical Vault',
  'Cold Storage', 'Allocated Vault', 'Capital.com', 'Degiro', 'Trading 212',
];


export const AddHoldingModal: React.FC<AddHoldingModalProps> = ({
  isOpen,
  onClose,
  onAddHolding,
  initialCategory,
  categories = DEFAULT_CATEGORIES,
  platforms = DEFAULT_PLATFORMS,
  onManageLists,
}) => {
  const [category, setCategory] = useState<AssetCategory>(
    initialCategory || 'Physical Precious Metals'
  );
  const [name, setName] = useState('');
  const [tickerOrSpec, setTickerOrSpec] = useState('');
  const [custody, setCustody] = useState<CustodyPlatform>('Physical Vault');
  const [complianceStatus, setComplianceStatus] = useState<ShariahCompliance>('Halal Approved');
  const [quantity, setQuantity] = useState<string>('2');
  const [unitPrice, setUnitPrice] = useState<string>('380.00');
  const [quantityUnit, setQuantityUnit] = useState<string>('units');
  const [purifyPercentage, setPurifyPercentage] = useState<number>(0);
  const [buyPrice, setBuyPrice] = useState<string>('');
  const [buyDate, setBuyDate] = useState<string>('');
  const [fees, setFees] = useState<string>('');
  const [priceLoading, setPriceLoading] = useState(false);
  const [priceSource, setPriceSource] = useState<string | null>(null);
  const [cleanTicker, setCleanTicker] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialCategory) {
      setCategory(initialCategory);
      if (initialCategory === 'Physical Precious Metals') {
        setCustody('Physical Vault');
        setQuantityUnit('coins');
        setComplianceStatus('Halal Approved');
      } else if (initialCategory === 'ETFs / Mutual Funds') {
        setCustody('Shares App');
        setQuantityUnit('units');
        setComplianceStatus('100% Shariah Compliant');
      } else if (initialCategory === 'Stocks / Shares') {
        setCustody('Shares App');
        setQuantityUnit('shares');
        setComplianceStatus('Halal');
        setPurifyPercentage(1.5);
      } else if (initialCategory === 'Cryptocurrency') {
        setCustody('Coinbase');
        setQuantityUnit('units');
        setComplianceStatus('Halal Approved (Spot)');
      } else if (initialCategory === 'Digital Commodities') {
        setCustody('Revolut');
        setQuantityUnit('units');
        setComplianceStatus('Halal Approved');
      } else if (initialCategory === 'Cash') {
        setCustody('N26');
        setQuantityUnit('EUR');
        setComplianceStatus('Halal Approved');
      } else if (initialCategory === 'Real Estate / Land') {
        setCustody('Physical Vault');
        setQuantityUnit('m²');
        setComplianceStatus('Halal Approved');
      }
    }
  }, [initialCategory, isOpen]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const ticker = tickerOrSpec.trim().toUpperCase();

    if (category === 'Cash') {
      setUnitPrice('1.00');
      setPriceSource('Fixed');
      return;
    }

    if (category === 'Real Estate / Land' || !ticker) {
      setPriceSource(null);
      setPriceLoading(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setPriceLoading(true);
      setPriceSource(null);
      try {
        if (category === 'Cryptocurrency') {
          const searchRes = await fetch(
            `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(ticker)}`
          );
          const searchData = await searchRes.json();
          const match = (searchData.coins as Array<{ id: string; symbol: string }>)
            ?.find((c) => c.symbol.toUpperCase() === ticker);
          if (!match) { setPriceSource('not_found'); return; }
          const priceRes = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${match.id}&vs_currencies=eur`
          );
          const priceData = await priceRes.json();
          if (priceData[match.id]?.eur) {
            setUnitPrice(String(priceData[match.id].eur));
            setPriceSource('CoinGecko');
            setCleanTicker(ticker);
          } else {
            setPriceSource('not_found');
          }
        } else {
          const url = `${APPS_SCRIPT_URL}?action=getPrice&ticker=${encodeURIComponent(ticker)}&category=${encodeURIComponent(category)}`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.price !== undefined) {
            setUnitPrice(String(data.price));
            setPriceSource(data.source || 'Live');
            setCleanTicker(ticker);
          } else {
            setPriceSource('not_found');
          }
        }
      } catch {
        setPriceSource('not_found');
      } finally {
        setPriceLoading(false);
      }
    }, 600);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [tickerOrSpec, category]);

  useEffect(() => {
    if (!isOpen) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      setPriceLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const numQty = parseFloat(quantity) || 0;
  const numPrice = parseFloat(unitPrice) || 0;
  const calculatedValue = numQty * numPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || numQty <= 0 || numPrice <= 0) return;

    const numBuyPrice = parseFloat(buyPrice) || undefined;
    const numFees = parseFloat(fees) || undefined;
    const realGain = numBuyPrice
      ? (numPrice - numBuyPrice) * numQty - (numFees || 0)
      : +(calculatedValue * 0.045).toFixed(2);

    onAddHolding({
      name: name.trim(),
      ticker: cleanTicker || undefined,
      tickerOrSpec: tickerOrSpec.trim() || `${category} Position`,
      category,
      custody,
      quantity: numQty,
      quantityUnit: quantityUnit.trim() || 'units',
      unitPrice: numPrice,
      gainLoss: +realGain.toFixed(2),
      complianceStatus,
      purifyDivsPercentage: purifyPercentage > 0 ? purifyPercentage : undefined,
      isZakatable: category !== 'Real Estate / Land',
      lastUpdated: 'Just now',
      buyPrice: numBuyPrice,
      buyDate: buyDate.trim() || undefined,
      fees: numFees,
    });

    onClose();
    setName('');
    setTickerOrSpec('');
    setQuantity('1');
    setUnitPrice('100.00');
    setBuyPrice('');
    setBuyDate('');
    setFees('');
    setCleanTicker('');
    setPriceSource(null);
    setPriceLoading(false);
  };

  return (
    <div
      id="add-holding-modal"
      className="fixed inset-0 bg-[#090e0b]/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#c4c7c3] rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#c4c7c3]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#090e0b]">add_box</span>
            <h3 className="text-lg font-semibold text-[#090e0b] font-headline">
              Add Holding to Category
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#444845] hover:text-[#090e0b] rounded-lg transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          {/* Target Category Selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#444845]">
                Target Asset Category
              </label>
              {onManageLists && (
                <button
                  type="button"
                  onClick={onManageLists}
                  className="text-[11px] text-[#3a674f] hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">tune</span>
                  Manage
                </button>
              )}
            </div>
            <select
              id="modal-category"
              value={category}
              onChange={(e) => {
                const cat = e.target.value;
                setCategory(cat);
                if (cat === 'Physical Precious Metals') {
                  setCustody('Physical Vault'); setQuantityUnit('coins'); setComplianceStatus('Halal Approved');
                } else if (cat === 'ETFs / Mutual Funds') {
                  setCustody('Shares App'); setQuantityUnit('units'); setComplianceStatus('100% Shariah Compliant');
                } else if (cat === 'Stocks / Shares') {
                  setCustody('Shares App'); setQuantityUnit('shares'); setComplianceStatus('Halal');
                } else if (cat === 'Cryptocurrency') {
                  setCustody('Coinbase'); setQuantityUnit('units'); setComplianceStatus('Halal Approved (Spot)');
                } else if (cat === 'Digital Commodities') {
                  setCustody('Revolut'); setQuantityUnit('units'); setComplianceStatus('Halal Approved');
                } else if (cat === 'Cash') {
                  setCustody('N26'); setQuantityUnit('EUR'); setComplianceStatus('Halal Approved');
                } else if (cat === 'Real Estate / Land') {
                  setCustody('Physical Vault'); setQuantityUnit('m²'); setComplianceStatus('Halal Approved');
                }
              }}
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Asset Name & Ticker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Asset Full Name
              </label>
              <input
                id="modal-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Microsoft Corp"
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Ticker / ISIN / Spec
              </label>
              <input
                id="modal-ticker"
                type="text"
                value={tickerOrSpec}
                onChange={(e) => setTickerOrSpec(e.target.value)}
                placeholder="e.g. NASDAQ: MSFT • Debt 14.2%"
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
            </div>
          </div>

          {/* Platform & Compliance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#444845]">
                  Custody / Platform
                </label>
                {onManageLists && (
                  <button
                    type="button"
                    onClick={onManageLists}
                    className="text-[11px] text-[#3a674f] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">tune</span>
                    Manage
                  </button>
                )}
              </div>
              <select
                id="modal-platform"
                value={custody}
                onChange={(e) => setCustody(e.target.value)}
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
              >
                {platforms.map((plat) => (
                  <option key={plat} value={plat}>{plat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Shariah Compliance Status
              </label>
              <select
                id="modal-halal"
                value={complianceStatus}
                onChange={(e) => setComplianceStatus(e.target.value as ShariahCompliance)}
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
              >
                <option value="Halal Approved">Halal Approved</option>
                <option value="100% Shariah Compliant">100% Shariah Compliant</option>
                <option value="Halal Approved (Spot)">Halal Approved (Spot)</option>
                <option value="Halal">Halal (Requires Dividend Purification)</option>
              </select>
            </div>
          </div>

          {/* Quantity & Unit & Price Math */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Quantity
              </label>
              <input
                id="modal-qty"
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="2"
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Unit (e.g. shares, oz)
              </label>
              <input
                id="modal-unit"
                type="text"
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value)}
                placeholder="shares"
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#444845] mb-1">
                Price per Unit (€)
              </label>
              <div className="relative">
                <input
                  id="modal-price"
                  type="number"
                  step="any"
                  value={unitPrice}
                  onChange={(e) => { setUnitPrice(e.target.value); setPriceSource(null); }}
                  placeholder="380.00"
                  required
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b] pr-7"
                />
                {priceLoading && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-[#3a674f] border-t-transparent rounded-full animate-spin" />
                )}
              </div>
              {priceSource && !priceLoading && (
                priceSource === 'not_found'
                  ? <p className="text-[11px] text-amber-600 mt-0.5">Price not found — enter manually</p>
                  : <p className="text-[11px] text-[#3a674f] mt-0.5">Live · {priceSource}</p>
              )}
            </div>
          </div>

          {/* Transaction Cost Basis (optional) */}
          <div>
            <label className="block text-xs font-semibold text-[#444845] mb-1">
              Transaction Details <span className="font-normal text-[#747874]">(optional — for real P&amp;L)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Buy Price per Unit (€)</label>
                <input
                  type="number"
                  step="any"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  placeholder="e.g. 350.00"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Buy Date</label>
                <input
                  type="text"
                  value={buyDate}
                  onChange={(e) => setBuyDate(e.target.value)}
                  placeholder="e.g. 15/06/2025"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Total Fees / Commission (€)</label>
                <input
                  type="number"
                  step="any"
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  placeholder="e.g. 1.99"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs font-normal text-[#090e0b] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b]"
                />
              </div>
            </div>
          </div>

          {/* Real-time Position Math Feedback */}
          <div className="p-3 bg-[#f5ede2] rounded-lg flex items-center justify-between border border-[#c4c7c3]/60">
            <div>
              <span className="text-[11px] font-semibold text-[#444845] block">
                Calculated Position Value
              </span>
              <span className="text-xs text-[#747874]">
                {numQty} {quantityUnit} × €{numPrice.toFixed(2)}
              </span>
            </div>
            <span
              id="modal-calculated-val"
              className="text-xl font-bold text-[#090e0b] tabular-nums font-headline"
            >
              {formatCurrency(calculatedValue, 'EUR')}
            </span>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#c4c7c3]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#c4c7c3] rounded-lg text-xs font-semibold text-[#090e0b] hover:bg-[#faf3e7] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              <span>Record Holding</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
