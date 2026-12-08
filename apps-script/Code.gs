// ============================================================
//  MUJI-Millionaire Portfolio Tracker — Google Apps Script Backend
// ============================================================
//
//  SETUP (run once):
//   1. Create a Google Spreadsheet (any name)
//   2. Copy its ID from the URL: spreadsheets/d/<<THIS PART>>/edit
//   3. Paste the ID into SPREADSHEET_ID below
//   4. Add free API keys below for live prices (optional)
//   5. Click Run → setup()  (first run asks for permissions — allow all)
//   6. Deploy → New Deployment → Web App
//        Execute as: Me
//        Who has access: Anyone
//   7. Copy the Web App URL → paste into src/config.ts in your React app
//
// ============================================================

// ─── YOUR CONFIG ────────────────────────────────────────────
const SPREADSHEET_ID = '1WEs6rZvej-WOnvuCjMxJ8Jofrux-j3k3hTAXEIsp0IA';

// Free API keys (all optional — app works without them, prices stay manual)
// Crypto:  CoinGecko needs NO key (completely free)
// Metals:  Get free key at https://metalpriceapi.com  (100 req/month free)
// Stocks:  Get free key at https://financialmodelingprep.com  (250 req/day free)
const METAL_PRICE_API_KEY = ''; // e.g. 'abc123...'
const FMP_API_KEY = '';         // e.g. 'abc123...'

// ─── SHEET NAMES ────────────────────────────────────────────
const HOLDINGS_SHEET   = 'Holdings';
const PRICES_SHEET     = 'Prices';
const CATEGORIES_SHEET = 'Categories';
const PLATFORMS_SHEET  = 'Platforms';

// Column order for Holdings sheet
const HOLDINGS_COLS = [
  'id', 'name', 'tickerOrSpec', 'category', 'custody',
  'quantity', 'quantityUnit', 'complianceStatus', 'purifyDivsPercentage',
  'buyPrice', 'buyDate', 'fees', 'notes', 'createdAt', 'updatedAt',
  'ticker', 'debtToEquity'
];

// Column order for Prices sheet
const PRICES_COLS = ['ticker', 'price', 'updatedAt', 'source'];

// Single-column list sheets (Categories / Platforms)
const LIST_COLS = ['name'];

// ─── HTTP ENTRY POINTS ──────────────────────────────────────
function doGet(e) {
  const action = (e.parameter && e.parameter.action) || 'getAll';
  let result;
  try {
    if (action === 'getAll') {
      result = {
        holdings:   getHoldings(),
        prices:     getPricesMap(),
        categories: getList(CATEGORIES_SHEET),
        platforms:  getList(PLATFORMS_SHEET)
      };
    } else if (action === 'getHoldings') {
      result = { holdings: getHoldings() };
    } else if (action === 'getPrices') {
      result = { prices: getPricesMap() };
    } else if (action === 'getCategories') {
      result = { categories: getList(CATEGORIES_SHEET) };
    } else if (action === 'getPlatforms') {
      result = { platforms: getList(PLATFORMS_SHEET) };
    } else if (action === 'getPrice') {
      result = getSinglePrice(e.parameter.ticker, e.parameter.category);
    } else {
      result = { error: 'Unknown GET action: ' + action };
    }
  } catch (err) {
    result = { error: err.toString() };
  }
  return jsonOut(result);
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut({ error: 'Invalid JSON: ' + err.toString() });
  }

  const action = body.action;
  let result;
  try {
    if (action === 'addHolding') {
      result = addHolding(body.holdings, body.initialPrice);
    } else if (action === 'updateHolding') {
      result = updateHolding(body.id, body.holdings);
    } else if (action === 'deleteHolding') {
      result = deleteHolding(body.id);
    } else if (action === 'addCategory') {
      result = addListItem(CATEGORIES_SHEET, body.name);
    } else if (action === 'deleteCategory') {
      result = deleteListItem(CATEGORIES_SHEET, body.name);
    } else if (action === 'addPlatform') {
      result = addListItem(PLATFORMS_SHEET, body.name);
    } else if (action === 'deletePlatform') {
      result = deleteListItem(PLATFORMS_SHEET, body.name);
    } else {
      result = { error: 'Unknown POST action: ' + action };
    }
  } catch (err) {
    result = { error: err.toString() };
  }
  return jsonOut(result);
}

function jsonOut(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─── SINGLE PRICE LOOKUP ─────────────────────────────────────
function getSinglePrice(ticker, category) {
  if (!ticker) return { error: 'No ticker' };
  ticker = ticker.toUpperCase();

  if (category === 'Cash') return { price: 1.0, source: 'Fixed' };

  if (category === 'Cryptocurrency') {
    var searchResp = UrlFetchApp.fetch('https://api.coingecko.com/api/v3/search?query=' + ticker, { muteHttpExceptions: true });
    var searchData = JSON.parse(searchResp.getContentText());
    var match = null;
    if (searchData.coins) {
      for (var i = 0; i < searchData.coins.length; i++) {
        if (searchData.coins[i].symbol.toUpperCase() === ticker) { match = searchData.coins[i]; break; }
      }
    }
    if (!match) return { error: 'Unknown crypto ticker: ' + ticker };
    var priceResp = UrlFetchApp.fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + match.id + '&vs_currencies=eur', { muteHttpExceptions: true });
    var priceData = JSON.parse(priceResp.getContentText());
    if (priceData[match.id] && priceData[match.id].eur) return { price: priceData[match.id].eur, source: 'CoinGecko' };
    return { error: 'CoinGecko returned no price' };
  }

  if ((category === 'Stocks / Shares' || category === 'ETFs / Mutual Funds') && FMP_API_KEY) {
    var fmpResp = UrlFetchApp.fetch('https://financialmodelingprep.com/api/v3/quote/' + ticker + '?apikey=' + FMP_API_KEY, { muteHttpExceptions: true });
    var fmpData = JSON.parse(fmpResp.getContentText());
    if (Array.isArray(fmpData) && fmpData[0] && fmpData[0].price) return { price: fmpData[0].price, source: 'FMP' };
    return { error: 'FMP returned no price' };
  }

  if (category === 'Physical Precious Metals' && METAL_PRICE_API_KEY) {
    var mResp = UrlFetchApp.fetch('https://api.metalpriceapi.com/v1/latest?api_key=' + METAL_PRICE_API_KEY + '&base=EUR&currencies=' + ticker, { muteHttpExceptions: true });
    var mData = JSON.parse(mResp.getContentText());
    if (mData.success && mData.rates && mData.rates[ticker]) return { price: 1 / mData.rates[ticker], source: 'MetalPriceAPI' };
    return { error: 'MetalPriceAPI returned no price' };
  }

  return { error: 'No price source available for this category' };
}

// ─── HOLDINGS — READ ────────────────────────────────────────
function getHoldings() {
  const sheet = getOrCreateSheet(HOLDINGS_SHEET);
  const data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  return data.slice(1)
    .map(function(row) {
      var obj = {};
      HOLDINGS_COLS.forEach(function(col, i) {
        var val = row[i];
        obj[col] = (val === '' || val === null || val === undefined) ? undefined : val;
      });
      if (obj['quantity'])             obj['quantity']             = parseFloat(obj['quantity']) || 0;
      if (obj['purifyDivsPercentage']) obj['purifyDivsPercentage'] = parseFloat(obj['purifyDivsPercentage']) || undefined;
      if (obj['buyPrice'])             obj['buyPrice']             = parseFloat(obj['buyPrice'])  || undefined;
      if (obj['fees'])                 obj['fees']                 = parseFloat(obj['fees'])      || undefined;
      return obj;
    })
    .filter(function(h) { return !!h['id']; });
}

// ─── HOLDINGS — ADD ─────────────────────────────────────────
function addHolding(data, initialPrice) {
  var sheet = getOrCreateSheet(HOLDINGS_SHEET);
  ensureHeaders(sheet, HOLDINGS_COLS);

  var id  = 'h_' + Date.now();
  var now = new Date().toISOString();

  var row = HOLDINGS_COLS.map(function(col) {
    if (col === 'id')        return id;
    if (col === 'createdAt') return now;
    if (col === 'updatedAt') return now;
    var v = data[col];
    return (v !== undefined && v !== null) ? v : '';
  });
  sheet.appendRow(row);

  if (initialPrice && data.tickerOrSpec) {
    var priceObj = {};
    priceObj[data.tickerOrSpec.toUpperCase()] = { price: initialPrice, source: 'Manual' };
    writePrices(priceObj);
  }

  return { success: true, id: id };
}

// ─── HOLDINGS — UPDATE ──────────────────────────────────────
function updateHolding(id, data) {
  var sheet = getOrCreateSheet(HOLDINGS_SHEET);
  var rows  = sheet.getDataRange().getValues();
  var now   = new Date().toISOString();

  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === id) {
      HOLDINGS_COLS.forEach(function(col, j) {
        if (col === 'id' || col === 'createdAt') return;
        if (col === 'updatedAt') {
          sheet.getRange(i + 1, j + 1).setValue(now);
        } else if (data[col] !== undefined) {
          sheet.getRange(i + 1, j + 1).setValue(data[col] !== null ? data[col] : '');
        }
      });
      return { success: true };
    }
  }
  return { error: 'Holding not found: ' + id };
}

// ─── HOLDINGS — DELETE ──────────────────────────────────────
function deleteHolding(id) {
  var sheet = getOrCreateSheet(HOLDINGS_SHEET);
  var rows  = sheet.getDataRange().getValues();

  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { error: 'Holding not found: ' + id };
}

// ─── PRICES — READ ──────────────────────────────────────────
function getPricesMap() {
  var sheet = getOrCreateSheet(PRICES_SHEET);
  var data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return {};

  var map = {};
  data.slice(1).forEach(function(row) {
    if (row[0]) {
      map[row[0]] = {
        price:     parseFloat(row[1]) || 0,
        updatedAt: row[2] ? row[2].toString() : '',
        source:    row[3] || 'Unknown'
      };
    }
  });
  return map;
}

// ─── PRICES — WRITE ─────────────────────────────────────────
function writePrices(prices) {
  var sheet        = getOrCreateSheet(PRICES_SHEET);
  ensureHeaders(sheet, PRICES_COLS);
  var now          = new Date().toISOString();
  var existingData = sheet.getDataRange().getValues();

  var rowIndex = {};
  existingData.slice(1).forEach(function(row, i) {
    if (row[0]) rowIndex[row[0]] = i + 2;
  });

  Object.keys(prices).forEach(function(ticker) {
    var info = prices[ticker];
    var row  = [ticker, info.price, now, info.source || 'Unknown'];
    if (rowIndex[ticker]) {
      sheet.getRange(rowIndex[ticker], 1, 1, 4).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
  });
}

// ─── CATEGORIES & PLATFORMS — READ ──────────────────────────
function getList(sheetName) {
  var sheet = getOrCreateSheet(sheetName);
  var data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1).map(function(row) { return row[0]; }).filter(Boolean);
}

// ─── CATEGORIES & PLATFORMS — ADD ───────────────────────────
function addListItem(sheetName, name) {
  if (!name || !name.trim()) return { error: 'Name is required' };
  var sheet    = getOrCreateSheet(sheetName);
  ensureHeaders(sheet, LIST_COLS);
  var existing = getList(sheetName);
  if (existing.indexOf(name.trim()) !== -1) return { error: 'Already exists: ' + name };
  sheet.appendRow([name.trim()]);
  return { success: true };
}

// ─── CATEGORIES & PLATFORMS — DELETE ────────────────────────
function deleteListItem(sheetName, name) {
  var sheet = getOrCreateSheet(sheetName);
  var data  = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === name) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { error: 'Not found: ' + name };
}

// ─── LIVE PRICE FETCHER (time-triggered every 15 min) ────────
function fetchLivePrices() {
  var holdings = getHoldings();
  if (!holdings.length) {
    Logger.log('No holdings to price. Skipping.');
    return;
  }

  var prices = {};

  // ── 1. CRYPTOCURRENCY — CoinGecko (free, no key) ──────────
  var COINGECKO_IDS = {
    'BTC':   'bitcoin',    'ETH':   'ethereum',  'SOL':  'solana',
    'BNB':   'binancecoin','ADA':   'cardano',   'XRP':  'ripple',
    'DOT':   'polkadot',   'LINK':  'chainlink', 'AVAX': 'avalanche-2',
    'MATIC': 'matic-network','ATOM':'cosmos',     'NEAR': 'near'
  };

  var cryptoHoldings = holdings.filter(function(h) {
    return h['category'] === 'Cryptocurrency';
  });

  if (cryptoHoldings.length > 0) {
    var cgIds = [];
    var tickerToId = {};
    cryptoHoldings.forEach(function(h) {
      var t  = (h['tickerOrSpec'] || '').toUpperCase();
      var id = COINGECKO_IDS[t];
      if (id && cgIds.indexOf(id) === -1) {
        cgIds.push(id);
        tickerToId[id] = t;
      }
    });

    if (cgIds.length > 0) {
      try {
        var cgUrl = 'https://api.coingecko.com/api/v3/simple/price?ids='
                  + cgIds.join(',') + '&vs_currencies=eur';
        var cgResp = UrlFetchApp.fetch(cgUrl, { muteHttpExceptions: true });
        var cgData = JSON.parse(cgResp.getContentText());
        cgIds.forEach(function(id) {
          if (cgData[id] && cgData[id].eur) {
            prices[tickerToId[id]] = { price: cgData[id].eur, source: 'CoinGecko' };
          }
        });
        Logger.log('CoinGecko: fetched ' + Object.keys(prices).length + ' prices');
      } catch (err) {
        Logger.log('CoinGecko error: ' + err);
      }
    }
  }

  // ── 2. PRECIOUS METALS — MetalPriceAPI (free 100 req/month) ─
  var metalsHoldings = holdings.filter(function(h) {
    return h['category'] === 'Physical Precious Metals'
        || h['category'] === 'Digital Commodities';
  });

  if (metalsHoldings.length > 0 && METAL_PRICE_API_KEY) {
    try {
      var metalUrl = 'https://api.metalpriceapi.com/v1/latest?api_key='
                   + METAL_PRICE_API_KEY + '&base=EUR&currencies=XAU,XAG,XPT,XPD';
      var metalResp = UrlFetchApp.fetch(metalUrl, { muteHttpExceptions: true });
      var metalData = JSON.parse(metalResp.getContentText());

      if (metalData.success && metalData.rates) {
        var rateXAU = metalData.rates['XAU'];
        var rateXAG = metalData.rates['XAG'];
        if (rateXAU) {
          var goldPerOz = 1 / rateXAU;
          prices['XAU']  = { price: goldPerOz,           source: 'MetalPriceAPI' };
          prices['GOLD'] = { price: goldPerOz,           source: 'MetalPriceAPI' };
          prices['GLD']  = { price: goldPerOz / 31.1035, source: 'MetalPriceAPI' };
        }
        if (rateXAG) {
          var silverPerOz = 1 / rateXAG;
          prices['XAG']    = { price: silverPerOz,           source: 'MetalPriceAPI' };
          prices['SILVER'] = { price: silverPerOz,           source: 'MetalPriceAPI' };
          prices['SLV']    = { price: silverPerOz / 31.1035, source: 'MetalPriceAPI' };
        }
        Logger.log('MetalPriceAPI: fetched XAU/XAG');
      }
    } catch (err) {
      Logger.log('MetalPriceAPI error: ' + err);
    }
  }

  // ── 3. STOCKS & ETFs — Financial Modeling Prep (250 req/day free) ─
  var stockHoldings = holdings.filter(function(h) {
    return h['category'] === 'Stocks / Shares'
        || h['category'] === 'ETFs / Mutual Funds';
  });

  if (stockHoldings.length > 0 && FMP_API_KEY) {
    var stockTickers = [];
    stockHoldings.forEach(function(h) {
      var t = (h['tickerOrSpec'] || '').toUpperCase();
      if (t && stockTickers.indexOf(t) === -1) stockTickers.push(t);
    });

    if (stockTickers.length > 0) {
      try {
        var fmpUrl = 'https://financialmodelingprep.com/api/v3/quote/'
                   + stockTickers.join(',') + '?apikey=' + FMP_API_KEY;
        var fmpResp = UrlFetchApp.fetch(fmpUrl, { muteHttpExceptions: true });
        var fmpData = JSON.parse(fmpResp.getContentText());

        if (Array.isArray(fmpData)) {
          fmpData.forEach(function(stock) {
            if (stock.symbol && stock.price) {
              prices[stock.symbol] = { price: stock.price, source: 'FMP' };
            }
          });
          Logger.log('FMP: fetched ' + fmpData.length + ' stock prices');
        }
      } catch (err) {
        Logger.log('FMP error: ' + err);
      }
    }
  }

  // ── 4. CASH — always 1.00 EUR ──────────────────────────────
  holdings.filter(function(h) {
    return h['category'] === 'Cash';
  }).forEach(function(h) {
    var t = (h['tickerOrSpec'] || '').toUpperCase();
    if (t) prices[t] = { price: 1.0, source: 'Fixed' };
  });

  if (Object.keys(prices).length > 0) {
    writePrices(prices);
    Logger.log('fetchLivePrices complete. Updated ' + Object.keys(prices).length + ' tickers.');
  } else {
    Logger.log('fetchLivePrices: no prices fetched (check API keys).');
  }
}

// ─── SETUP — run this once manually ─────────────────────────
function setup() {
  ensureHeaders(getOrCreateSheet(HOLDINGS_SHEET), HOLDINGS_COLS);
  ensureHeaders(getOrCreateSheet(PRICES_SHEET), PRICES_COLS);

  // Seed default Categories (only adds missing ones — safe to re-run)
  var catSheet = getOrCreateSheet(CATEGORIES_SHEET);
  ensureHeaders(catSheet, LIST_COLS);
  var defaultCategories = [
    'Physical Precious Metals', 'Stocks / Shares', 'ETFs / Mutual Funds',
    'Cryptocurrency', 'Digital Commodities', 'Cash', 'Real Estate / Land'
  ];
  var existingCats = getList(CATEGORIES_SHEET);
  defaultCategories.forEach(function(cat) {
    if (existingCats.indexOf(cat) === -1) catSheet.appendRow([cat]);
  });

  // Seed default Platforms (only adds missing ones — safe to re-run)
  var platSheet = getOrCreateSheet(PLATFORMS_SHEET);
  ensureHeaders(platSheet, LIST_COLS);
  var defaultPlatforms = [
    'Coinbase', 'N26', 'Shares App', 'Revolut', 'Physical Vault',
    'Cold Storage', 'Allocated Vault', 'Capital.com', 'Degiro', 'Trading 212'
  ];
  var existingPlats = getList(PLATFORMS_SHEET);
  defaultPlatforms.forEach(function(plat) {
    if (existingPlats.indexOf(plat) === -1) platSheet.appendRow([plat]);
  });

  // Remove any existing fetchLivePrices triggers to avoid duplicates
  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if (trigger.getHandlerFunction() === 'fetchLivePrices') {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger('fetchLivePrices')
    .timeBased()
    .everyMinutes(15)
    .create();

  Logger.log('✅ Setup complete!');
  Logger.log('   Sheets created: Holdings, Prices, Categories, Platforms');
  Logger.log('   Price refresh trigger: every 15 minutes');
  Logger.log('   Next step: Deploy as Web App and copy the URL into src/config.ts');
}

// ─── HELPERS ─────────────────────────────────────────────────
function getOrCreateSheet(name) {
  var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

function ensureHeaders(sheet, cols) {
  var firstCell = sheet.getRange(1, 1).getValue();
  if (!firstCell) {
    sheet.getRange(1, 1, 1, cols.length).setValues([cols]);
    var headerRange = sheet.getRange(1, 1, 1, cols.length);
    headerRange.setBackground('#1f2421');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}
