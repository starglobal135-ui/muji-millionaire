import React, { useState } from 'react';
import { Currency, HoldingItem } from '../types';
import { formatCurrency } from '../utils/formatters';

interface RecalculateModalProps {
  item: HoldingItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: HoldingItem) => void;
  currency: Currency;
}

export const RecalculateModal: React.FC<RecalculateModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
  currency,
}) => {
  if (!isOpen || !item) return null;

  const [quantity, setQuantity] = useState(item.quantity.toString());
  const [unitPrice, setUnitPrice] = useState(item.unitPrice.toString());

  const q = parseFloat(quantity) || 0;
  const p = parseFloat(unitPrice) || 0;
  const newPositionVal = q * p;
  const oldPositionVal = item.quantity * item.unitPrice;
  const delta = newPositionVal - oldPositionVal;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (q <= 0 || p <= 0) return;

    onSave({
      ...item,
      quantity: q,
      unitPrice: p,
      gainLoss: +(item.gainLoss + delta).toFixed(2),
      lastUpdated: 'Just now',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-[#090e0b]/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#c4c7c3] rounded-xl max-w-md w-full p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-[#c4c7c3]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3a674f]">calculate</span>
            <h3 className="text-base font-semibold text-[#090e0b]">
              Recalculate Live Value
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#444845] hover:text-[#090e0b] rounded"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div className="my-3">
          <div className="text-xs font-semibold text-[#090e0b]">{item.name}</div>
          <div className="text-[11px] text-[#747874]">{item.tickerOrSpec}</div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#444845] mb-1">
              Quantity ({item.quantityUnit})
            </label>
            <input
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-1.5 text-xs text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#444845] mb-1">
              Live Unit Price ({currency})
            </label>
            <input
              type="number"
              step="any"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              required
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-1.5 text-xs text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            />
          </div>

          <div className="p-3 bg-[#faf3e7] border border-[#c4c7c3]/60 rounded-lg space-y-1 text-xs">
            <div className="flex justify-between text-[#444845]">
              <span>Current Position:</span>
              <span className="tabular-nums">{formatCurrency(oldPositionVal, currency)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#090e0b]">
              <span>New Position Value:</span>
              <span className="tabular-nums">{formatCurrency(newPositionVal, currency)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#747874]">Valuation Change:</span>
              <span
                className={`tabular-nums font-medium ${
                  delta >= 0 ? 'text-[#3a674f]' : 'text-[#ba1a1a]'
                }`}
              >
                {delta >= 0 ? '+' : ''}
                {formatCurrency(delta, currency)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-[#c4c7c3]">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-[#c4c7c3] rounded-lg text-xs font-medium text-[#090e0b] hover:bg-[#faf3e7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#090e0b] text-white rounded-lg text-xs font-medium hover:bg-[#1f2421]"
            >
              Apply Revaluation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
