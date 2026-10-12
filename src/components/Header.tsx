/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Currency, NavigationTab } from '../types';

/** Minimal user shape — no Firebase dependency */
export interface CloudUser {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

interface HeaderProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddModal: () => void;
  isSyncing: boolean;
  user: CloudUser | null;
  /** No-op in the Sheets version — kept for API compatibility */
  onSignInWithGoogle?: () => void;
  /** No-op in the Sheets version — kept for API compatibility */
  onSignOut?: () => void;
  isCloudConnected: boolean;
  onLock?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  currency,
  onCurrencyChange,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  isSyncing,
  user,
  onSignInWithGoogle,
  onSignOut,
  isCloudConnected,
  onLock,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  return (
    <header className="w-full bg-[#fff8f1] border-b border-[#c4c7c3] sticky top-0 z-30">
      {/* Mobile search expansion */}
      {showMobileSearch && (
        <div className="sm:hidden px-4 py-2 border-b border-[#c4c7c3] bg-[#fff8f1]">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[#444845] text-base pointer-events-none">
              search
            </span>
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search holdings, ISIN, tickers..."
              className="w-full bg-white border border-[#c4c7c3] rounded-lg pl-8 pr-8 py-1.5 text-xs font-normal text-[#1e1b15] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => { onSearchChange(''); setShowMobileSearch(false); }}
                className="absolute right-2.5 top-2 text-[#747874]"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>
        </div>
      )}
      <div className="flex justify-between items-center w-full px-4 sm:px-6 lg:px-14 max-w-7xl mx-auto h-16">
        {/* Brand & Search cluster */}
        <div className="flex items-center gap-4 lg:gap-6">
          <div
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => onTabChange('holdings')}
          >
            <span className="text-xl font-bold tracking-tight text-[#090e0b] font-headline">
              MUJI-Millionaire
            </span>
            <span className="text-[11px] font-semibold text-[#747874] px-1.5 py-0.5 border border-[#c4c7c3] rounded">
              無印資産
            </span>
          </div>

          {/* Search bar */}
          <div className="relative w-56 lg:w-64 hidden sm:block">
            <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[#444845] text-base pointer-events-none">
              search
            </span>
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search holdings, ISIN, tickers..."
              className="w-full bg-white border border-[#c4c7c3] rounded-lg pl-8 pr-3 py-1.5 text-xs font-normal text-[#1e1b15] placeholder:text-[#747874] focus:outline-none focus:border-[#090e0b] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-2 text-[#747874] hover:text-[#090e0b]"
                title="Clear search"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {(['portfolio', 'holdings', 'purification', 'audit'] as NavigationTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`py-4 transition-colors text-xs font-semibold tracking-wider uppercase ${
                currentTab === tab
                  ? 'border-b-2 border-[#090e0b] text-[#090e0b]'
                  : 'text-[#444845] hover:text-[#090e0b]'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>

        {/* Trailing Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile search toggle */}
          <button
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className="sm:hidden p-1.5 rounded-lg hover:bg-[#faf3e7] transition-colors text-[#444845]"
            title="Search"
          >
            <span className="material-symbols-outlined text-lg">
              {showMobileSearch ? 'search_off' : 'search'}
            </span>
          </button>

          {/* Google Sheets Status Badge */}
          <div
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-2xs cursor-default ${
              isCloudConnected
                ? 'bg-[#e7f4ec] border-[#3a674f]/30'
                : 'bg-[#faf3e7] border-[#d6ccbd]'
            }`}
            title={
              isCloudConnected
                ? 'Connected to Google Sheets — all data saved automatically'
                : 'Not connected to Google Sheets backend'
            }
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isCloudConnected ? 'bg-[#3a674f] animate-pulse' : 'bg-[#a89060]'
              }`}
            ></span>
            <span
              className={`text-[11px] font-semibold flex items-center gap-1 ${
                isCloudConnected ? 'text-[#1f4a34]' : 'text-[#665239]'
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">
                {isCloudConnected ? 'cloud_done' : 'cloud_off'}
              </span>
              {isCloudConnected ? 'Sheets Active' : 'Offline'}
            </span>
          </div>

          {/* Live API Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#bceecf] rounded-full border border-[#3a674f]/20 shadow-xs">
            <span
              className={`w-2 h-2 rounded-full bg-[#3a674f] ${
                isSyncing ? 'animate-ping' : 'animate-pulse'
              }`}
            ></span>
            <span className="text-[11px] font-semibold text-[#224f39]">
              {isSyncing ? 'Syncing Feeds...' : 'Live Feeds Active'}
            </span>
          </div>

          {/* Currency Switcher */}
          <div className="relative">
            <button
              id="currency-selector-btn"
              onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
              className="px-2.5 py-1.5 border border-[#c4c7c3] text-[#090e0b] rounded-lg text-xs font-semibold hover:bg-[#faf3e7] transition-colors flex items-center gap-1 bg-white"
            >
              <span>{currency === 'EUR' ? 'EUR (€)' : currency === 'USD' ? 'USD ($)' : 'GBP (£)'}</span>
              <span className="material-symbols-outlined text-xs">expand_more</span>
            </button>

            {showCurrencyDropdown && (
              <div className="absolute right-0 mt-1 w-28 bg-white border border-[#c4c7c3] rounded-lg shadow-lg py-1 z-40">
                {(['EUR', 'USD', 'GBP'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      onCurrencyChange(c);
                      setShowCurrencyDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-[#faf3e7] flex items-center justify-between ${
                      currency === c ? 'font-bold text-[#090e0b] bg-[#f5ede2]' : 'text-[#444845]'
                    }`}
                  >
                    <span>{c === 'EUR' ? 'EUR (€)' : c === 'USD' ? 'USD ($)' : 'GBP (£)'}</span>
                    {currency === c && (
                      <span className="material-symbols-outlined text-xs">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="flex items-center border-l border-[#c4c7c3] pl-2 gap-1 text-[#444845]">
            <div className="relative">
              <button
                id="notifications-btn"
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-1.5 rounded-lg hover:bg-[#faf3e7] transition-colors relative text-[#444845] hover:text-[#090e0b]"
                title="Notifications"
              >
                <span className="material-symbols-outlined text-lg">notifications</span>
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#3a674f] rounded-full"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#c4c7c3] rounded-xl shadow-xl p-3 z-50 text-left">
                  <div className="flex items-center justify-between pb-2 border-b border-[#c4c7c3]">
                    <span className="text-xs font-semibold text-[#090e0b]">Compliance & Alerts</span>
                    <span className="text-[10px] bg-[#bceecf] text-[#224f39] px-1.5 py-0.5 rounded-full font-medium">
                      2 Unread
                    </span>
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    <div className="p-2 bg-[#faf3e7] rounded-lg border border-[#e9e1d6]">
                      <div className="flex items-center gap-1.5 text-[#3a674f] font-semibold text-[11px]">
                        <span className="material-symbols-outlined text-xs">verified</span>
                        Q2 AAOIFI Screen Passed
                      </div>
                      <p className="text-[11px] text-[#444845] mt-0.5">
                        All equity holdings remained within permissible 33% debt limits.
                      </p>
                      <span className="text-[10px] text-[#747874] mt-1 block">15 mins ago</span>
                    </div>
                    <div className="p-2 bg-[#faf3e7] rounded-lg border border-[#e9e1d6]">
                      <div className="flex items-center gap-1.5 text-[#1f2421] font-semibold text-[11px]">
                        <span className="material-symbols-outlined text-xs">water_drop</span>
                        Dividend Purification Ready
                      </div>
                      <p className="text-[11px] text-[#444845] mt-0.5">
                        Purification fund ready to route to charitable causes.
                      </p>
                      <span className="text-[10px] text-[#747874] mt-1 block">1 hour ago</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Add Asset Button */}
          <button
            id="header-add-asset-btn"
            onClick={onOpenAddModal}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#1f2421] text-white rounded-lg text-xs font-medium hover:bg-[#090e0b] transition-all shadow-xs active:scale-98"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            <span>Add Asset</span>
          </button>

          {/* Investor Avatar / Profile */}
          <div className="relative">
            <button
              id="user-profile-menu-btn"
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="w-8 h-8 rounded-full border border-[#c4c7c3] overflow-hidden bg-[#efe7dc] flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-[#3a674f]/40 transition-all flex items-center justify-center focus:outline-none"
              title={user?.email ?? 'Portfolio Manager'}
            >
              {user?.photoURL ? (
                <img className="w-full h-full object-cover" alt={user.displayName ?? 'Investor'} src={user.photoURL} />
              ) : (
                <img
                  className="w-full h-full object-cover"
                  alt="Portfolio manager"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6dDz3w59qPJksMcdpfNlssbdZsC5hCZdqMkL7yE1-pQeb_wZUyM8H8Jaax2fr2JMkNoHtu6KG5qmeXWNCBPNuT09Io-3zXY06OnZuvnGcUd19QOQsDj4Dbd-n3RXz3kSnzjVSFGh_fIsDtDkp67PrCxxUTiDN2X5JWLfD5yhTwAyWifLZ2FRX3_hmmpI-V7NPgIAf8k0OeHWCIVYa1pNFpDqJmuBpI097NYHirb7GQ_prNPWozvI"
                />
              )}
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#c4c7c3] rounded-xl shadow-2xl p-4 z-50 text-left animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center gap-3 pb-3 border-b border-[#e9e1d6]">
                  <div className="w-10 h-10 rounded-full border border-[#c4c7c3] overflow-hidden bg-[#efe7dc] flex-shrink-0">
                    {user?.photoURL ? (
                      <img className="w-full h-full object-cover" src={user.photoURL} alt="Profile" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1f2421] text-white text-xs font-bold">
                        {user?.email ? user.email[0].toUpperCase() : 'M'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#090e0b] truncate">
                      {user?.displayName ?? 'Islamic Capital Investor'}
                    </div>
                    <div className="text-[11px] text-[#747874] truncate">
                      {user?.email ?? 'Portfolio Manager'}
                    </div>
                  </div>
                </div>

                {/* Google Sheets Status Section */}
                <div className="my-3 p-2.5 bg-[#fbf8f3] rounded-lg border border-[#e9e1d6] space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#747874]">Database Engine:</span>
                    <span className="font-semibold text-[#090e0b] flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-[#3a674f]">table_chart</span>
                      Google Sheets
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#747874]">Backend:</span>
                    <span className="font-semibold text-[#090e0b]">Apps Script Web App</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#747874]">Price Refresh:</span>
                    <span className="font-semibold text-[#224f39] bg-[#bceecf]/60 px-1.5 py-0.2 rounded text-[10px]">
                      Every 15 min
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#747874]">Sync Status:</span>
                    <span className="font-semibold text-[#090e0b]">
                      {isCloudConnected ? 'Connected ✓' : 'Connecting…'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-1">
                  <button
                    onClick={() => setShowProfileDropdown(false)}
                    className="flex-1 py-1.5 px-3 border border-[#c4c7c3] text-[#444845] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 hover:bg-[#faf3e7]"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                    <span>Close</span>
                  </button>
                  {onLock && (
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        onLock();
                      }}
                      className="flex-1 py-1.5 px-3 bg-[#090e0b] text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 hover:bg-[#1f2421] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">lock</span>
                      <span>Lock</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
