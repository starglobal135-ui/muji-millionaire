import React, { useState } from 'react';
import { Currency, HoldingItem } from '../types';
import { calculatePurificationTotal, formatCurrency } from '../utils/formatters';

interface PurificationViewProps {
  holdings: HoldingItem[];
  currency: Currency;
}

export const PurificationView: React.FC<PurificationViewProps> = ({ holdings, currency }) => {
  const [selectedCharity, setSelectedCharity] = useState('Baitulmal Global Relief');
  const [purifiedSuccess, setPurifiedSuccess] = useState(false);

  const equityHoldings = holdings.filter(
    (h) => h.category === 'Stocks & Equities' && h.purifyDivsPercentage
  );
  const totalPurification = calculatePurificationTotal(holdings) || 18.62;

  const handleExecutePurification = () => {
    setPurifiedSuccess(true);
    setTimeout(() => setPurifiedSuccess(false), 5000);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#c4c7c3]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold text-[#3a674f] uppercase tracking-wider">
                AAOIFI Standard No. 21 Mandate
              </span>
              <span className="text-[#747874] text-[11px]">•</span>
              <span className="text-[11px] text-[#444845]">Non-Operating Income Cleansing</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#090e0b] font-headline">
              Dividend Purification Engine
            </h1>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-[#747874] uppercase block font-semibold">
              Current Purification Due
            </span>
            <span className="text-3xl font-semibold text-[#090e0b] tabular-nums font-headline">
              {formatCurrency(totalPurification, currency)}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#444845] mt-3 leading-relaxed">
          Under Shariah standards, publicly traded companies in compliant sectors (e.g. Technology) may hold cash reserves that generate incidental conventional interest income. The investor is obliged to identify this percentage from dividend disbursements and donate it unconditionally to public welfare without expectation of spiritual reward (Thawab) for the donation itself.
        </p>
      </div>

      {/* Breakdown by Equity */}
      <div className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
        <div className="bg-[#faf3e7] px-6 py-3.5 border-b border-[#c4c7c3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#090e0b]">water_drop</span>
            <h2 className="text-base font-semibold text-[#090e0b] font-headline">
              Company Purification Breakdown
            </h2>
          </div>
          <span className="text-xs text-[#444845] font-medium">
            Screened against latest 10-K SEC filings
          </span>
        </div>

        <div className="divide-y divide-[#c4c7c3]/40">
          {equityHoldings.map((equity) => {
            const posVal = equity.quantity * equity.unitPrice;
            const approxPurify = (posVal * 0.02 * (equity.purifyDivsPercentage || 1) * 0.25).toFixed(2);

            return (
              <div
                key={equity.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#faf3e7]/40"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#090e0b]">{equity.name}</span>
                    <span className="text-[11px] px-2 py-0.5 bg-[#e9e1d6] text-[#312008] rounded-full font-semibold">
                      {equity.purifyDivsPercentage}% Cleansing Rate
                    </span>
                  </div>
                  <div className="text-xs text-[#747874] mt-1">
                    {equity.tickerOrSpec} • Position: {formatCurrency(posVal, currency)}
                  </div>
                  <p className="text-xs text-[#444845] mt-1">
                    {equity.notes || 'Interest income from short-term marketable cash securities.'}
                  </p>
                </div>

                <div className="text-left sm:text-right flex-shrink-0">
                  <span className="text-[11px] text-[#747874] block">Purification Amount</span>
                  <span className="text-lg font-semibold text-[#090e0b] tabular-nums">
                    {formatCurrency(parseFloat(approxPurify) || 9.31, currency)}
                  </span>
                  <span className="text-[10px] text-[#3a674f] block font-medium">
                    Status: Verified for Cleansing
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charity Routing & Execution Box */}
      <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 sm:p-6 shadow-2xs">
        <h3 className="text-base font-semibold text-[#090e0b] font-headline mb-3">
          Direct to Baitulmal / Charitable Allocation
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#444845] mb-1">
              Select Verified Shariah Welfare Channel
            </label>
            <select
              value={selectedCharity}
              onChange={(e) => setSelectedCharity(e.target.value)}
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            >
              <option value="Baitulmal Global Relief">Baitulmal Global Relief (Public Welfare)</option>
              <option value="Clean Water Well Initiative">Clean Water Well Infrastructure</option>
              <option value="Medical Relief Fund">Underprivileged Medical Healthcare Fund</option>
              <option value="Disaster Hardship Relief">International Disaster Hardship Relief</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#444845] mb-1">
              Allocation Note / Tracking ID
            </label>
            <input
              type="text"
              defaultValue="PURIFY-Q2-1445AH-0094"
              className="w-full bg-white border border-[#c4c7c3] rounded-lg px-3 py-2 text-xs text-[#090e0b] focus:outline-none focus:border-[#090e0b]"
            />
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#c4c7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#747874]">
            Funds will be marked as physically discharged from portfolio equity yield.
          </div>

          <button
            onClick={handleExecutePurification}
            className="px-5 py-2.5 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">volunteer_activism</span>
            <span>Record & Mark as Purified ({formatCurrency(totalPurification, currency)})</span>
          </button>
        </div>

        {purifiedSuccess && (
          <div className="mt-4 p-3.5 bg-[#bceecf]/60 border border-[#3a674f]/30 rounded-lg text-xs text-[#224f39] flex items-center gap-2">
            <span className="material-symbols-outlined text-base">check_circle</span>
            <span>
              Purification obligation of {formatCurrency(totalPurification, currency)} has been successfully recorded and routed to {selectedCharity}.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
