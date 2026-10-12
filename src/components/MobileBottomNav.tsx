import React from 'react';
import { NavigationTab } from '../types';

interface MobileBottomNavProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

const TABS: { tab: NavigationTab; label: string; icon: string; activeIcon: string }[] = [
  { tab: 'portfolio',    label: 'Portfolio',    icon: 'donut_large',  activeIcon: 'donut_large' },
  { tab: 'holdings',    label: 'Holdings',     icon: 'table_rows',   activeIcon: 'table_rows' },
  { tab: 'purification',label: 'Purify',       icon: 'water_drop',   activeIcon: 'water_drop' },
  { tab: 'audit',       label: 'Audit',        icon: 'fact_check',   activeIcon: 'fact_check' },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentTab, onTabChange }) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#fff8f1] border-t border-[#c4c7c3] flex">
      {TABS.map(({ tab, label, icon, activeIcon }) => {
        const isActive = currentTab === tab;
        return (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors"
          >
            <span
              className={`material-symbols-outlined text-2xl transition-colors ${
                isActive ? 'text-[#3a674f]' : 'text-[#747874]'
              }`}
              style={{
                fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              {isActive ? activeIcon : icon}
            </span>
            <span
              className={`text-[10px] font-semibold tracking-wide transition-colors ${
                isActive ? 'text-[#3a674f]' : 'text-[#747874]'
              }`}
            >
              {label}
            </span>
            {isActive && (
              <span className="absolute bottom-0 w-10 h-0.5 bg-[#3a674f] rounded-t-full" />
            )}
          </button>
        );
      })}
    </nav>
  );
};
