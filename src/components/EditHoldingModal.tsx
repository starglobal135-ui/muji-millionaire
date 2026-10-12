import React, { useState, useEffect } from 'react';
import { AssetCategory, CustodyPlatform, HoldingItem, ShariahCompliance } from '../types';

const DEFAULT_CATEGORIES = [
  'Physical Precious Metals', 'Stocks / Shares', 'ETFs / Mutual Funds',
  'Cryptocurrency', 'Digital Commodities', 'Cash', 'Real Estate / Land',
];
const DEFAULT_PLATFORMS = [
  'Coinbase', 'N26', 'Shares App', 'Revolut', 'Physical Vault',
  'Cold Storage', 'Allocated Vault', 'Capital.com', 'Degiro', 'Trading 212',
];

interface EditHoldingModalProps {
  item: HoldingItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: HoldingItem) => void;
  categories?: string[];
  platforms?: string[];
  onManageLists?: () => void;
}

export const EditHoldingModal: React.FC<EditHoldingModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
  categories = DEFAULT_CATEGORIES,
  platforms = DEFAULT_PLATFORMS,
  onManageLists,
}) => {
  if (!isOpen || !item) return null;

  const [name, setName] = useState(item.name);
  const [tickerOrSpec, setTickerOrSpec] = useState(item.tickerOrSpec);
  const [category, setCategory] = useState<AssetCategory>(item.category);
  const [custody, setCustody] = useState<CustodyPlatform>(item.custody);
  const [complianceStatus, setComplianceStatus] = useState<ShariahCompliance>(
    item.complianceStatus
  );
  const [quantity, setQuantity] = useState(item.quantity.toString());
  const [quantityUnit, setQuantityUnit] = useState(item.quantityUnit);
  const [unitPrice, setUnitPrice] = useState(item.unitPrice.toString());
  const [purifyPercentage, setPurifyPercentage] = useState(
    item.purifyDivsPercentage?.toString() || '0'
  );
  const [notes, setNotes] = useState(item.notes || '');
  const [buyPrice, setBuyPrice] = useState(item.buyPrice?.toString() || '');
  const [buyDate, setBuyDate] = useState(item.buyDate || '');
  const [fees, setFees] = useState(item.fees?.toString() || '');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setTickerOrSpec(item.tickerOrSpec);
      setCategory(item.category);
      setCustody(item.custody);
      setComplianceStatus(item.complianceStatus);
      setQuantity(item.quantity.toString());
      setQuantityUnit(item.quantityUnit);
      setUnitPrice(item.unitPrice.toString());
      setPurifyPercentage(item.purifyDivsPercentage?.toString() || '0');
      setNotes(item.notes || '');
      setBuyPrice(item.buyPrice?.toString() || '');
      setBuyDate(item.buyDate || '');
      setFees(item.fees?.toString() || '');
    }
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = parseFloat(quantity) || item.quantity;
    const p = parseFloat(unitPrice) || item.unitPrice;
    const purifyVal = parseFloat(purifyPercentage) || 0;

    const numBuyPrice = parseFloat(buyPrice) || undefined;
    const numFees = parseFloat(fees) || undefined;
    const realGain = numBuyPrice
      ? (p - numBuyPrice) * q - (numFees || 0)
      : item.gainLoss;

    onSave({
      ...item,
      name: name.trim(),
      tickerOrSpec: tickerOrSpec.trim(),
      category,
      custody,
      complianceStatus,
      quantity: q,
      quantityUnit: quantityUnit.trim(),
      unitPrice: p,
      gainLoss: +realGain.toFixed(2),
      purifyDivsPercentage: purifyVal > 0 ? purifyVal : undefined,
      notes: notes.trim(),
      lastUpdated: 'Just now',
      buyPrice: numBuyPrice,
      buyDate: buyDate.trim() || undefined,
      fees: numFees,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-[#090e0b]/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#c4c7c3] rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-xl relative my-8">
        <div className="flex items-center justify-between pb-3 border-b border-[#c4c7c3]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#090e0b]">edit_note</span>
            <h3 className="text-lg font-semibold text-[#090e0b]">Edit Holding Details</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#444845] hover:text-[#090e0b] rounded"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#444845] mb-1">Asset Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#444845] mb-1">
              Ticker / Specification
            </label>
            <input
              type="text"
              value={tickerOrSpec}
              onChange={(e) => setTickerOrSpec(e.target.value)}
              required
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-[#444845]">Category</label>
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
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-[#444845]">Custody</label>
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
                value={custody}
                onChange={(e) => setCustody(e.target.value)}
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
              >
                {platforms.map((plat) => (
                  <option key={plat} value={plat}>{plat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#444845] mb-1">Quantity</label>
              <input
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#444845] mb-1">Unit</label>
              <input
                type="text"
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value)}
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#444845] mb-1">Unit Price (€)</label>
              <input
                type="number"
                step="any"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                required
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#444845] mb-1">
              Shariah Compliance Status
            </label>
            <select
              value={complianceStatus}
              onChange={(e) => setComplianceStatus(e.target.value as ShariahCompliance)}
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
            >
              <option value="Halal Approved">Halal Approved</option>
              <option value="100% Shariah Compliant">100% Shariah Compliant</option>
              <option value="Halal Approved (Spot)">Halal Approved (Spot)</option>
              <option value="Halal">Halal (Requires Dividend Purification)</option>
            </select>
          </div>

          {category === 'Stocks / Shares' && (
            <div>
              <label className="block font-semibold text-[#444845] mb-1">
                Dividend Purification Required (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={purifyPercentage}
                onChange={(e) => setPurifyPercentage(e.target.value)}
                className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
                placeholder="e.g. 1.8"
              />
            </div>
          )}

          {/* Transaction Details */}
          <div>
            <label className="block font-semibold text-[#444845] mb-1">
              Transaction Details <span className="font-normal text-[#747874]">(for real P&amp;L)</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Buy Price/Unit (€)</label>
                <input
                  type="number"
                  step="any"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  placeholder="e.g. 350.00"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Buy Date</label>
                <input
                  type="text"
                  value={buyDate}
                  onChange={(e) => setBuyDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#747874] mb-1">Fees (€)</label>
                <input
                  type="number"
                  step="any"
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  placeholder="e.g. 1.99"
                  className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#444845] mb-1">Custodian Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-[#090e0b]"
              placeholder="Physical serial number, custody terms, or screening certificate notes..."
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#c4c7c3]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#c4c7c3] rounded-lg text-xs font-semibold text-[#090e0b] hover:bg-[#faf3e7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
