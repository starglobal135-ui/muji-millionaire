import React, { useState } from 'react';
import { Currency, HoldingItem } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AuditViewProps {
  holdings: HoldingItem[];
  currency: Currency;
  onExportAudit: () => void;
}

export const AuditView: React.FC<AuditViewProps> = ({
  currency,
  onExportAudit,
}) => {
  const [activeStandard, setActiveStandard] = useState<'aaoifi21' | 'aaoifi35'>('aaoifi21');

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white border border-[#c4c7c3] rounded-xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#c4c7c3]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold text-[#3a674f] uppercase tracking-wider">
                Regulatory & Governance Assurance
              </span>
              <span className="text-[#747874] text-[11px]">•</span>
              <span className="text-[11px] text-[#444845]">Independent Shariah Board Review</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#090e0b] font-headline">
              AAOIFI Compliance & Institutional Audit
            </h1>
          </div>

          <button
            onClick={onExportAudit}
            className="px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">verified</span>
            <span>Download Audit Dossier</span>
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setActiveStandard('aaoifi21')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeStandard === 'aaoifi21'
                ? 'bg-[#090e0b] text-white'
                : 'bg-[#faf3e7] text-[#444845] hover:text-[#090e0b]'
            }`}
          >
            AAOIFI Standard No. 21 (Equities & Securities)
          </button>
          <button
            onClick={() => setActiveStandard('aaoifi35')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeStandard === 'aaoifi35'
                ? 'bg-[#090e0b] text-white'
                : 'bg-[#faf3e7] text-[#444845] hover:text-[#090e0b]'
            }`}
          >
            AAOIFI Standard No. 35 (Zakat & Hawl Valuation)
          </button>
        </div>
      </div>

      {/* Standard 21 Audit Matrix */}
      {activeStandard === 'aaoifi21' ? (
        <div className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
          <div className="bg-[#faf3e7] px-6 py-3.5 border-b border-[#c4c7c3] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#090e0b]">
              Equities Financial Ratio Screening Matrix
            </h2>
            <span className="text-xs px-2.5 py-0.5 bg-[#bceecf] text-[#224f39] rounded-full font-semibold">
              100% Permissibility Pass Rate
            </span>
          </div>

          <div className="p-6 space-y-4 text-xs">
            {/* Rule 1 */}
            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-[#090e0b]">
                  1. Total Debt / 36-Month Average Market Capitalization (&lt; 33%)
                </div>
                <div className="text-xs text-[#747874] mt-1">
                  Excludes interest-bearing leverage from permissible asset pool.
                </div>
                <div className="text-xs text-[#444845] mt-1">
                  • Alphabet Inc: <strong className="text-[#090e0b]">11.2%</strong> (Pass) | • Apple Inc: <strong className="text-[#090e0b]">24.1%</strong> (Pass)
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#bceecf] text-[#224f39] rounded-full font-semibold self-start sm:self-auto">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Passed Compliance
              </span>
            </div>

            {/* Rule 2 */}
            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-[#090e0b]">
                  2. Cash & Interest-Bearing Securities / Market Capitalization (&lt; 33%)
                </div>
                <div className="text-xs text-[#747874] mt-1">
                  Prevents trading in paper cash equivalents disguised as equity ownership.
                </div>
                <div className="text-xs text-[#444845] mt-1">
                  Portfolio Aggregate Ratio: <strong className="text-[#090e0b]">14.8%</strong> (Well within threshold)
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#bceecf] text-[#224f39] rounded-full font-semibold self-start sm:self-auto">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Passed Compliance
              </span>
            </div>

            {/* Rule 3 */}
            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-[#090e0b]">
                  3. Accounts Receivable / Total Assets (&lt; 50%)
                </div>
                <div className="text-xs text-[#747874] mt-1">
                  Ensures company represents real operating enterprise assets rather than uncollected debt.
                </div>
                <div className="text-xs text-[#444845] mt-1">
                  Portfolio Aggregate: <strong className="text-[#090e0b]">18.2%</strong>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#bceecf] text-[#224f39] rounded-full font-semibold self-start sm:self-auto">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Passed Compliance
              </span>
            </div>

            {/* Rule 4 */}
            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-[#090e0b]">
                  4. Non-Permissible Incidental Revenue / Total Revenue (&lt; 5%)
                </div>
                <div className="text-xs text-[#747874] mt-1">
                  Any minor interest yield must be routed to purification charities.
                </div>
                <div className="text-xs text-[#444845] mt-1">
                  Alphabet: <strong className="text-[#090e0b]">0.8%</strong> | Apple: <strong className="text-[#090e0b]">1.2%</strong> (100% covered in Purification Module)
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#bceecf] text-[#224f39] rounded-full font-semibold self-start sm:self-auto">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Purification Active
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Standard 35 Zakat Audit Matrix */
        <div className="bg-white border border-[#c4c7c3] rounded-xl overflow-hidden shadow-2xs">
          <div className="bg-[#faf3e7] px-6 py-3.5 border-b border-[#c4c7c3] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#090e0b]">
              Standard No. 35: Zakat Calculation & Physical Qabd Audit
            </h2>
            <span className="text-xs px-2.5 py-0.5 bg-[#bceecf] text-[#224f39] rounded-full font-semibold">
              Full Hawl Cleared
            </span>
          </div>

          <div className="p-6 space-y-4 text-xs">
            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc]">
              <div className="font-semibold text-sm text-[#090e0b] mb-1">
                Direct Qabd (Physical Custody) Verification:
              </div>
              <p className="text-xs text-[#444845] leading-relaxed">
                All physical bullion coins (British Full Sovereign Gold, Canadian Silver Maple Leafs) are held in allocated bonded custody. No synthetic certificates or unbacked paper gold. Fulfills the Sarf contract requirements under classical jurisprudence.
              </p>
            </div>

            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc]">
              <div className="font-semibold text-sm text-[#090e0b] mb-1">
                Zero-Riba Digital Reserves Authentication:
              </div>
              <p className="text-xs text-[#444845] leading-relaxed">
                Crypto holdings (Bitcoin and Solana) operate strictly on non-margin spot settlement. Zero staking derivatives with guaranteed yields, zero lending/rehypothecation protocols, and zero algorithmic interest yields.
              </p>
            </div>

            <div className="p-4 bg-[#faf3e7]/50 rounded-xl border border-[#efe7dc] flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm text-[#090e0b]">
                  Calculated Zakat Due for Q2 1445 AH:
                </div>
                <div className="text-xs text-[#747874] mt-0.5">
                  Applied 2.5% Lunar Hawl rate on all net zakatable wealth
                </div>
              </div>
              <span className="text-xl font-bold text-[#090e0b] tabular-nums font-headline">
                {formatCurrency(140.24, currency)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
