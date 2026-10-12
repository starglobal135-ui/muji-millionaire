/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Replace this URL with your deployed Google Apps Script Web App URL.
 * After deploying Code.gs as a Web App, copy the URL and paste it here.
 *
 * Steps:
 *  1. Open Google Apps Script (script.google.com)
 *  2. Open the portfolio project
 *  3. Click Deploy → New Deployment → Web App
 *  4. Set "Who has access" to "Anyone"
 *  5. Copy the Web App URL and paste below
 */
export const APPS_SCRIPT_URL: string =
  'https://script.google.com/macros/s/AKfycbwhgtipgIvoEIQDhkSHRZfAt7vyvfLM_pscFKTMacNTmSGBxJY5mEnQd_HDjgfWrCo/exec';

/** Target allocation percentages for each asset category (must sum to 100) */
export const ALLOCATION_TARGETS: Record<string, number> = {
  'Physical Precious Metals': 25,
  'Stocks / Shares': 25,
  'ETFs / Mutual Funds': 20,
  'Cryptocurrency': 15,
  'Digital Commodities': 5,
  'Cash': 5,
  'Real Estate / Land': 5,
};

/** Nisab threshold in troy ounces of gold (AAOIFI standard) */
export const NISAB_GOLD_OZ = 85; // grams ÷ 31.1035 ≈ 2.73 oz; standard = 85g gold or 595g silver
export const ZAKAT_RATE = 0.025; // 2.5%

/** Per-platform €5,000 cap alert threshold */
export const PLATFORM_CAP_ALERT_EUR = 5000;
