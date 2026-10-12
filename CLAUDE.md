# MUJI-Millionaire Portfolio Tracker — Project Notes

## What This App Is
Shariah-compliant Islamic investment portfolio tracker for Mujee's brother.
- Tracks halal assets across 7 categories
- Computes Zakat, dividend purification, AAOIFI audit
- Backend: Google Sheets via Google Apps Script Web App
- Frontend: React 19 + TypeScript + Tailwind CSS v4 + Vite

---

## Running the App

```bash
npm install       # first time only
npm run dev       # starts at http://localhost:3000
```

---

## Backend (Google Sheets)

**Spreadsheet ID:** `1WEs6rZvej-WOnvuCjMxJ8Jofrux-j3k3hTAXEIsp0IA`

**Web App URL** (already set in `src/config.ts`):
```
https://script.google.com/macros/s/AKfycbwhgtipgIvoEIQDhkSHRZfAt7vyvfLM_pscFKTMacNTmSGBxJY5mEnQd_HDjgfWrCo/exec
```

**Apps Script backend file:** `apps-script/Code.gs`
- Uses `body.holdings` (plural) for addHolding and updateHolding POST actions
- `body.data` is WRONG — the deployed backend expects `body.holdings`
- Price refresh trigger runs every 15 minutes automatically

**To redeploy backend after Code.gs changes:**
Deploy → Manage deployments → Edit (pencil icon) → New version → Deploy

---

## Changes Made in This Session

### 1. Mobile Bottom Navigation (`src/components/MobileBottomNav.tsx`) — NEW FILE
- Fixed critical mobile bug: nav tabs were `hidden md:flex` with no mobile alternative
- Added fixed bottom tab bar on mobile (hidden on desktop `md+`)
- 4 tabs: Portfolio, Holdings, Purify, Audit with Material Symbols icons
- Active tab shows green filled icon + green underline indicator

### 2. Mobile Search (`src/components/Header.tsx`)
- Added search icon button in header visible only on mobile (`sm:hidden`)
- Tapping it drops a full-width search bar below the header
- Desktop search bar unchanged

### 3. Main content padding (`src/App.tsx`)
- Added `pb-24 md:pb-10` to `<main>` so content isn't hidden behind the mobile nav bar
- Footer gets `mb-16 md:mb-0` for same reason

### 4. Custom Category & Platform inputs (`src/components/AddHoldingModal.tsx`, `EditHoldingModal.tsx`)
- Replaced hardcoded `<select>` dropdowns for Category and Platform with HTML5 `<input list>` + `<datalist>` comboboxes
- User can pick from predefined suggestions OR type any custom value
- New custom categories/platforms appear as their own section in the Holdings table automatically

### 5. Dynamic Holdings Table (`src/components/HoldingsTable.tsx`)
- Category view: after the 7 predefined categories, renders a catch-all section for any custom categories
- Platform view: after predefined platforms, dynamically renders any custom platforms found in holdings

### 6. Loosened TypeScript types (`src/types.ts`)
- `AssetCategory` changed from union type to `string`
- `CustodyPlatform` changed from union type to `string`
- Allows custom values without TypeScript errors

### 7. Formatters updated (`src/utils/formatters.ts`)
- `calculateCategoryTotals` now returns `Record<string, number>` (no longer requires predefined categories)
- `calculatePlatformTotals` same

### 8. Config type fix (`src/config.ts`)
- Added `: string` annotation to `APPS_SCRIPT_URL` to prevent TypeScript literal comparison errors

### 9. API payload key fix (`src/api/sheetsApi.ts`)
- `addHolding` now sends `holdings:` (not `holding:` or `data:`) to match deployed Code.gs
- `updateHolding` same fix

---

## Known Bugs NOT Yet Fixed
- `ticker` and `debtToEquity` fields missing from `HOLDINGS_COLS` in Code.gs — never written to Sheets
- Hardcoded values in `HeroSummary.tsx`: Nisab threshold (€5,280), compliance % (98.2%), gain % (+5.04%)
- Currency exchange rates hardcoded in `formatters.ts` (stale over time)
- Firebase/Firestore dead code: `src/lib/firebase.ts` and `src/services/holdingsService.ts` — unused, safe to delete

---

## Deployment Plan
- Frontend → Vercel (free Hobby tier, unlimited projects)
- Backend → stays in Google Apps Script (already deployed)
- No server needed — pure static SPA + serverless backend
