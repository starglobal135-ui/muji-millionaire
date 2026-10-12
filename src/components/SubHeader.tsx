import React from 'react';

interface SubHeaderProps {
  onSync: () => void;
  isSyncing: boolean;
  onExport: () => void;
  onOpenAddModal: () => void;
  title?: string;
  subtitle?: string;
}

export const SubHeader: React.FC<SubHeaderProps> = ({
  onSync,
  isSyncing,
  onExport,
  onOpenAddModal,
  title = 'Holdings Architecture',
  subtitle = 'Asset Allocation Module • Q2 1445 AH Real-time Ledger',
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[#c4c7c3]">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-semibold text-[#3a674f] tracking-wider uppercase">
            {subtitle.split('•')[0]}
          </span>
          <span className="text-[#747874] text-[11px]">•</span>
          <span className="text-[11px] text-[#444845] font-normal">
            {subtitle.split('•')[1] || 'Q2 1445 AH Real-time Ledger'}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#090e0b] tracking-tight font-headline">
          {title}
        </h1>
      </div>

      {/* Quick Action Controls */}
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <button
          id="sync-btn"
          onClick={onSync}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#c4c7c3] rounded-lg text-xs font-semibold text-[#1e1b15] hover:bg-[#faf3e7] transition-all shadow-2xs active:scale-98 cursor-pointer disabled:opacity-75"
        >
          <span
            className={`material-symbols-outlined text-sm ${isSyncing ? 'animate-spin text-[#3a674f]' : ''}`}
            id="sync-icon"
          >
            sync
          </span>
          <span>{isSyncing ? 'Syncing...' : 'Sync Live Prices'}</span>
        </button>

        <button
          id="export-audit-btn"
          onClick={onExport}
          className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#c4c7c3] rounded-lg text-xs font-semibold text-[#1e1b15] hover:bg-[#faf3e7] transition-all shadow-2xs active:scale-98 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">ios_share</span>
          <span>Export Audit</span>
        </button>

        <button
          id="add-holding-top-btn"
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#090e0b] text-white rounded-lg text-xs font-semibold hover:bg-[#1f2421] transition-all shadow-2xs active:scale-98 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">add_circle</span>
          <span>+ Add Holding</span>
        </button>
      </div>
    </div>
  );
};
