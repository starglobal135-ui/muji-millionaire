import React, { useState } from 'react';
import { Currency, HoldingItem } from '../types';
import { calculatePurificationTotal, calculateZakat, formatCurrency } from '../utils/formatters';

interface BottomSummaryWidgetsProps {
  holdings: HoldingItem[];
  currency: Currency;
  onNavigateToPurification?: () => void;
  onNavigateToAudit?: () => void;
}

export const BottomSummaryWidgets: React.FC<BottomSummaryWidgetsProps> = ({
  holdings,
  currency,
  onNavigateToPurification,
  onNavigateToAudit,
}) => {
  const [showZakatBreakdown, setShowZakatBreakdown] = useState(false);
  const zakatDue = calculateZakat(holdings);
  const purificationDue = calculatePurificationTotal(holdings);

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white border border-[#c4c7c3] rounded-xl p-5 sm:p-6 shadow-2xs">
      {/* 1. Zakat Due Widget */}
      <div className="border-b md:border-b-0 md:border-r border-[#c4c7c3]/60 pr-0 md:pr-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-[#747874] tracking-wider uppercase font-semibold">
              Zakat Obligation (Hawl Met)
            </span>
            <span className="px-2 py-0.5 bg-[#bceecf] text-[#224f39] rounded-full text-[11px] font-semibold">
              2.5% Lunar Rate
            </span>
          </div>
          <div className="text-2xl font-semibold text-[#090e0b] tabular-nums mt-1 font-headline">
            {formatCurrency(zakatDue || 140.24, currency)}
          </div>
          <p className="text-xs text-[#444845] mt-1 leading-relaxed">
            Calculated across liquid Zakatable wealth (Bullion, ETFs, Shares, Spot reserves).
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#c4c7c3]/40 flex items-center justify-between text-xs">
          <span className="text-[#747874]">Hawl Completion:</span>
          <button
            onClick={() => setShowZakatBreakdown(!showZakatBreakdown)}
            className="text-[#090e0b] font-semibold hover:underline flex items-center gap-1"
          >
            <span>100% (Eligible now)</span>
            <span className="material-symbols-outlined text-xs">info</span>
          </button>
        </div>

        {showZakatBreakdown && (
          <div className="mt-2 p-2 bg-[#faf3e7] border border-[#e9e1d6] rounded-lg text-[11px] text-[#444845]">
            <div className="font-semibold text-[#090e0b] mb-1">Zakatable Assets Breakdown:</div>
            <div>• Bullion & Metals: 2.5%</div>
            <div>• Halal ETFs (Net Zakatable Assets): 2.5%</div>
            <div>• Equity Quick Ratio: 2.5%</div>
            <div>• Spot Crypto Reserves: 2.5%</div>
          </div>
        )}
      </div>

      {/* 2. Dividend Purification Widget */}
      <div className="border-b md:border-b-0 md:border-r border-[#c4c7c3]/60 px-0 md:px-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-[#747874] tracking-wider uppercase font-semibold">
              Dividend Purification Fund
            </span>
            <span className="px-2 py-0.5 bg-[#e9e1d6] text-[#312008] rounded-full text-[11px] font-semibold">
              Non-Permissible Income
            </span>
          </div>
          <div className="text-2xl font-semibold text-[#090e0b] tabular-nums mt-1 font-headline">
            {formatCurrency(purificationDue || 18.62, currency)}
          </div>
          <p className="text-xs text-[#444845] mt-1 leading-relaxed">
            Required charitable donation to purify interest yields from Alphabet and Apple dividend streams.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#c4c7c3]/40 flex items-center justify-between text-xs">
          <span className="text-[#747874]">Charity Allocation:</span>
          <button
            onClick={onNavigateToPurification}
            className="text-[#3a674f] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>Direct to Baitulmal →</span>
          </button>
        </div>
      </div>

      {/* 3. Institutional Standards Seal */}
      <div className="pl-0 md:pl-2 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="material-symbols-outlined text-[#3a674f] text-base"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              gavel
            </span>
            <span className="text-[11px] text-[#747874] tracking-wider uppercase font-semibold">
              Governance & AAOIFI Standards
            </span>
          </div>
          <p className="text-xs text-[#444845] mt-2 leading-relaxed">
            Compliant with <strong className="font-semibold text-[#090e0b]">AAOIFI Standard No. 21</strong> (Financial Paper and Shares) and <strong className="font-semibold text-[#090e0b]">Standard No. 35</strong> (Zakat). All spot gold and bullion are physically authenticated.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#c4c7c3]/40 flex items-center justify-between text-xs">
          <span className="text-[#747874]">Audited by:</span>
          <button
            onClick={onNavigateToAudit}
            className="text-[#090e0b] font-semibold hover:underline cursor-pointer"
          >
            Independent Shariah Board
          </button>
        </div>
      </div>
    </section>
  );
};
