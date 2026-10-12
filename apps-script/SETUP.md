# MUJI-Millionaire — Google Sheets Backend Setup

This guide sets up the free backend in about 10–15 minutes.
No billing required. Everything runs on Google's free tier.

---

## What you'll set up

| Component | What it is | Cost |
|-----------|-----------|------|
| Google Sheets | The database (holds your holdings + live prices) | Free |
| Google Apps Script | The backend API (handles reads/writes + fetches live prices) | Free |
| CoinGecko | Crypto prices (BTC, ETH, XRP…) | Free — no API key needed |
| MetalPriceAPI | Gold & silver prices | Free — 100 req/month (plenty) |
| Financial Modeling Prep | Stock & ETF prices (AAPL, AMZN…) | Free — 250 req/day |

---

## Step 1 — Get your API keys (takes 5 minutes)

### MetalPriceAPI (for gold & silver)
1. Go to https://metalpriceapi.com
2. Click "Get Free API Key"
3. Sign up with an email
4. Copy your API key from the dashboard

### Financial Modeling Prep (for stocks & ETFs)
1. Go to https://financialmodelingprep.com
2. Click "Get my API Key" (top right)
3. Sign up with an email
4. Copy your API key from the dashboard

Save both keys — you'll need them in Step 3.

---

## Step 2 — Create the Google Sheet

1. Go to https://sheets.google.com
2. Create a **new blank spreadsheet**
3. Name it: `MUJI-Millionaire Portfolio`
4. Copy the **Spreadsheet ID** from the URL bar:
   ```
   https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit
   ```
   The ID is the long string between `/d/` and `/edit`.
   Example: `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms`

---

## Step 3 — Create the Apps Script

1. With your spreadsheet open, click **Extensions → Apps Script**
   (A new tab opens — this is your backend server)

2. Delete all existing code in the editor

3. Open the file `apps-script/Code.gs` from the ZIP you received

4. Copy ALL of it and paste it into the Apps Script editor

5. At the top of the file, fill in your details:
   ```javascript
   const CONFIG = {
     SPREADSHEET_ID: 'PASTE_YOUR_SPREADSHEET_ID_HERE',  // from Step 2
     METAL_PRICE_API_KEY: 'PASTE_YOUR_METALPRICEAPI_KEY_HERE',  // from Step 1
     FMP_API_KEY: 'PASTE_YOUR_FMP_KEY_HERE',  // from Step 1
   };
   ```

6. Click **Save** (floppy disk icon or Ctrl+S)

---

## Step 4 — Run setup (creates Sheets + price trigger)

1. In the Apps Script editor, find the function dropdown at the top
   (it probably says `doGet` or `myFunction`)
2. Change it to **`setup`**
3. Click the **▶ Run** button
4. First time: Google will ask for permissions — click:
   - **Review permissions**
   - Choose your Google account
   - Click **Advanced** → **Go to MUJI-Millionaire Portfolio (unsafe)**
     (this is your own code — it's safe, Google just warns about new scripts)
   - Click **Allow**
5. Wait ~5 seconds — check the execution log at the bottom
   You should see: `Setup complete!`
6. Go back to your Google Sheet — you should now see two tabs:
   - **Holdings** (with column headers)
   - **Prices** (with column headers)

---

## Step 5 — Deploy as Web App (makes it an API)

1. In the Apps Script editor, click **Deploy → New deployment**
2. Click the gear ⚙ icon next to "Type" → Select **Web app**
3. Fill in:
   - **Description**: `MUJI Portfolio API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
     (Don't worry — the URL is private. No one can guess it.)
4. Click **Deploy**
5. Click **Authorize access** → follow the same permission flow as Step 4
6. Copy the **Web App URL** — it looks like:
   ```
   https://script.google.com/macros/s/AKfycb.../exec
   ```
   **Save this URL — you'll need it in Step 6.**

---

## Step 6 — Wire the frontend to your backend

1. Open the file `src/config.ts` in the project you received
2. Find this line:
   ```typescript
   export const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Replace `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` with the URL from Step 5:
   ```typescript
   export const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycb.../exec';
   ```
4. Save the file

---

## Step 7 — Build and deploy the frontend

```bash
# Install dependencies (one time)
bun install

# Build for production
bun run build

# The built files are in the dist/ folder
# Upload dist/ to any static host:
# - Netlify: drag-and-drop dist/ at netlify.com
# - Vercel: run `npx vercel deploy --prod` from the project root
# - GitHub Pages: push dist/ to the gh-pages branch
# - Firebase Hosting: bun run firebase deploy (only Hosting, not Functions — still free)
```

---

## How live prices work

Once you run the `setup` function, Apps Script creates an automatic time trigger
that runs `fetchLivePrices()` **every 15 minutes**.

Each run:
1. Reads which tickers you hold from the Holdings sheet
2. Calls CoinGecko for crypto prices (free, no key)
3. Calls MetalPriceAPI for XAU (gold) and XAG (silver)
4. Calls Financial Modeling Prep for stocks and ETFs
5. Writes all prices to the Prices sheet

In the frontend, clicking **Sync** calls the API to get the latest prices
from the Prices sheet. Since prices are fetched automatically every 15 min,
the sync is almost always instant.

---

## Price sources by asset type

| Asset Type | Price Source | Notes |
|-----------|-------------|-------|
| Cryptocurrency | CoinGecko | Free, no key. Supports BTC, ETH, XRP, etc. |
| Physical Gold | MetalPriceAPI | XAU (troy oz price in EUR) |
| Physical Silver | MetalPriceAPI | XAG (troy oz price in EUR) |
| Stocks & Shares | Financial Modeling Prep | AAPL, AMZN, GOOG, etc. |
| ETFs | Financial Modeling Prep | VUAA, HIWO, IGLO, etc. |
| Digital Commodities | Financial Modeling Prep | Commodity ETPs |
| Cash | Fixed at 1.0 EUR | N26, Revolut balances |
| Real Estate / Land | Manual only | Property values set manually |

---

## Tickers to use

When adding a holding, the **Ticker/Spec** field determines which price feed
is used. Here are the correct tickers:

**Crypto (CoinGecko IDs):**
```
bitcoin, ethereum, ripple, solana, cardano, dogecoin,
polkadot, chainlink, avalanche-2, litecoin
```

**Metals:**
```
XAU  → Gold (troy oz)
XAG  → Silver (troy oz)
```

**Stocks (exchange symbols):**
```
AAPL, MSFT, AMZN, GOOG, NVDA, TSM, TSLA, ASML
```

**ETFs:**
```
VUAA, CSPX, HIWO, IGLO, WSML, ESGD
```

To add a new ticker, update the `CRYPTO_IDS`, `STOCK_TICKERS`, or `METAL_TICKERS`
arrays in `Code.gs` and redeploy (Step 5 → New deployment).

---

## Troubleshooting

### "Could not reach Google Sheets"
- Check that `APPS_SCRIPT_URL` in `src/config.ts` is correct
- Make sure you deployed as **Web App** (not just as API Executable)
- Make sure **Who has access** is set to **Anyone** in the deployment

### Prices not updating
- Check that the `setup()` function ran successfully (it installs the trigger)
- In Apps Script, go to **Triggers** (clock icon on left sidebar)
- You should see a trigger for `fetchLivePrices` running every 15 minutes
- If not, run `setup()` again

### Holdings not saving
- Check the Apps Script execution logs: **Executions** (left sidebar)
- The POST body parsing requires the body to be valid JSON
- The frontend sends `Content-Type: text/plain` — this is intentional (avoids CORS)

### CORS error in browser console
- Make sure your deployment is a **Web App**, not an API Executable
- Make sure **Execute as: Me** and **Who has access: Anyone** are set

---

## Redeploy after code changes

Any time you change `Code.gs`:
1. Deploy → **New deployment** (not "Manage deployments")
2. Copy the new URL
3. Update `src/config.ts` with the new URL
4. Rebuild: `bun run build`

This is because each deployment gets its own URL. The old URL keeps working
until you delete that deployment.

---

*MUJI-Millionaire • 無印資産 • AAOIFI Standard No. 21 & No. 35*
*Built with ❤ for the Muslim investor — fully Shariah-compliant architecture*
