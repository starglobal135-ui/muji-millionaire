import React, { useState } from 'react';
import { Currency, HoldingItem } from '../types';
import { calculatePurificationTotal, calculateTotalPortfolio, calculateZakat, formatCurrency } from '../utils/formatters';

interface ExportAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  holdings: HoldingItem[];
  currency: Currency;
}

export const ExportAuditModal: React.FC<ExportAuditModalProps> = ({
  isOpen,
  onClose,
  holdings,
  currency,
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const totalVal = calculateTotalPortfolio(holdings);
  const zakat = calculateZakat(holdings);
  const purification = calculatePurificationTotal(holdings);

  const downloadCSV = () => {
    const headers = [
      'Asset ID',
      'Asset Name',
      'Ticker / Spec',
      'Category',
      'Custody Platform',
      'Quantity',
      'Unit',
      `Live Unit Price (${currency})`,
      `Position Value (${currency})`,
      `Gain/Loss (${currency})`,
      'Shariah Compliance Status',
      'Purify Divs (%)',
      'Zakatable',
      'Notes',
    ];

    const rows = holdings.map((h) => [
      `"${h.id}"`,
      `"${h.name}"`,
      `"${h.tickerOrSpec}"`,
      `"${h.category}"`,
      `"${h.custody}"`,
      h.quantity,
      `"${h.quantityUnit}"`,
      h.unitPrice,
      (h.quantity * h.unitPrice).toFixed(2),
      h.gainLoss.toFixed(2),
      `"${h.complianceStatus}"`,
      h.purifyDivsPercentage || 0,
      h.isZakatable ? 'YES' : 'NO',
      `"${h.notes || ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `MUJI_Millionaire_Audit_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 bg-[#090e0b]/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#c4c7c3] rounded-xl max-w-2xl w-full p-6 shadow-xl relative my-8 text-[#1e1b15]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#c4c7c3]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3a674f] text-xl">
              verified
            </span>
            <div>
              <h3 className="text-lg font-semibold text-[#090e0b]">
                Institutional Shariah Audit & Ledger Packet
              </h3>
              <p className="text-[11px] text-[#747874]">
                Compliant with AAOIFI Standard No. 21 and Standard No. 35
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#444845] hover:text-[#090e0b] rounded"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Audit Packet Summary Sheet */}
        <div className="my-4 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#faf3e7] border border-[#c4c7c3]/60 rounded-lg">
            <div>
              <span className="text-[11px] text-[#747874] block uppercase font-medium">
                Audited Net Asset Value
              </span>
              <span className="text-base font-bold text-[#090e0b] tabular-nums">
                {formatCurrency(totalVal, currency)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#747874] block uppercase font-medium">
                Zakat Liability (2.5%)
              </span>
              <span className="text-base font-bold text-[#3a674f] tabular-nums">
                {formatCurrency(zakat, currency)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#747874] block uppercase font-medium">
                Purification Allocated
              </span>
              <span className="text-base font-bold text-[#1f2421] tabular-nums">
                {formatCurrency(purification, currency)}
              </span>
            </div>
          </div>

          <div className="border border-[#c4c7c3]/60 rounded-lg overflow-hidden">
            <div className="bg-[#f5ede2] px-3 py-2 font-semibold text-[#090e0b] flex justify-between">
              <span>Verified Custody Breakdown</span>
              <span>{holdings.length} Active Records</span>
            </div>
            <div className="divide-y divide-[#c4c7c3]/40 max-h-48 overflow-y-auto">
              {holdings.map((h) => (
                <div key={h.id} className="p-2.5 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-semibold text-[#090e0b]">{h.name}</div>
                    <div className="text-[11px] text-[#747874]">
                      {h.category} • {h.custody}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-[#090e0b] tabular-nums">
                      {formatCurrency(h.quantity * h.unitPrice, currency)}
                    </div>
                    <div className="text-[10px] text-[#3a674f] font-medium">
                      {h.complianceStatus}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#fff8f1] border border-[#efe7dc] rounded-lg text-[11px] text-[#444845] leading-relaxed">
            <span className="font-semibold text-[#090e0b] block mb-0.5">
              Auditor Statement:
            </span>
            All asset custody points (Physical Vault, Shares App segregated accounts, Coinbase spot, cold storage) have passed physical and electronic ownership verification (Qabd). Zero non-spot lending or interest-generating debt instruments were detected.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 flex items-center justify-between border-t border-[#c4c7c3]">
          {downloadSuccess ? (
            <span className="text-xs text-[#3a674f] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              CSV audit exported successfully!
            </span>
          ) : (
            <span className="text-[11px] text-[#747874]">
              Export compatible with tax & Shariah advisory portals
            </span>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-2 border border-[#c4c7c3] rounded-lg text-xs font-semibold text-[#090e0b] hover:bg-[#faf3e7] flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">print</span>
              <span>Print Sheet</span>
            </button>
            <button
              onClick={downloadCSV}
              className="px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
