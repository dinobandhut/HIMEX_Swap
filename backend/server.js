require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
let ethers = null;
try {
  ethers = require('ethers');
} catch {
  ethers = null;
}

const app = express();
const PORT = process.env.PORT || 8080;

// Official DEX Constants
const OFFICIAL_FEE_RECEIVER = (
  process.env.OFFICIAL_FEE_RECEIVER || '0xe51a6adc58e6dd37f43875414c15b02d10647738'
).toLowerCase();
const OFFICIAL_OWNER_WALLET = (
  process.env.OFFICIAL_OWNER_WALLET || '0x3f48248FFE235a5205d1D781fB6c852c71fc1556'
).toLowerCase();
const LISTING_FEE_USDT = parseFloat(process.env.LISTING_FEE_USDT || '5.0');
const TATASWAP_FACTORY_ADDRESS = (
  process.env.HIMEXSWAP_FACTORY_ADDRESS || process.env.TATASWAP_FACTORY_ADDRESS || '0xe27A51b2aA55B8B0b594e858AF15fD2eb651B69c'
).trim();
const TATASWAP_POOL_ADDRESS = (
  process.env.HIMEXSWAP_POOL_ADDRESS || process.env.TATASWAP_POOL_ADDRESS || ''
).trim();
const TATASWAP_ROUTER_ADDRESS = (
  process.env.HIMEXSWAP_ROUTER_ADDRESS || process.env.TATASWAP_ROUTER_ADDRESS || '0x3DE773d8D03930d865303586C4DC922bF35B7456'
).trim();
const WHMX_ADDRESS = (
  process.env.WHMX_ADDRESS || process.env.WTATA_ADDRESS || '0xf3E14630FD3E2D710091518ebDca57173e054984'
).trim();
const OFFICIAL_BRIDGE_VAULT_HIMEX = (
  process.env.BRIDGE_VAULT_HIMEX || process.env.BRIDGE_VAULT_TATASERVICE || '0x1745C4791C3cDe6a4573CDAb4f96DB0395fcB1Cf'
).trim();
const OFFICIAL_HMX_TOKEN_ADDRESS = (
  process.env.HMX_TOKEN_ADDRESS || process.env.TATASWAP_TOKEN_ADDRESS || '0x511351296219cdE1CF143eEc5f5800B0bA193BCE'
).trim();
const OFFICIAL_USDT_TOKEN_ADDRESS = (
  process.env.USDT_ADDRESS || '0x4F17341560736050a036384c1D929026f44D5209'
).trim();
const OFFICIAL_LISTING_FEE_ADDRESS = (
  process.env.HIMEXSWAP_LISTING_FEE_ADDRESS || process.env.TATASWAP_LISTING_FEE_ADDRESS || '0x5CEAFf85a5Ec7dDEA76fF63470db6b45Cb475Bf9'
).trim();
const OFFICIAL_FEE_MANAGER_ADDRESS = (
  process.env.HIMEXSWAP_FEE_MANAGER_ADDRESS || '0x90b54dA138FF24acDB6BB2622174576FCe5054C1'
).trim();

function isOwnerWallet(addr) {
  return typeof addr === 'string' && addr.trim().toLowerCase() === OFFICIAL_OWNER_WALLET;
}

// Mainnet Blockchain RPC Endpoints (HIMEX Smart Chain, ETH, BNB, Polygon, Core)
const HIMEX_CHAIN_META = {
  name: 'HIMEX Smart Chain',
  symbol: 'HMX',
  chainId: 810161,
  rpcUrl: process.env.HIMEX_RPC_URL || process.env.TATA_RPC_URL || 'https://rpchimex.duckdns.org/rpc',
  explorerUrl: 'https://explorerhimex.duckdns.org',
  infoUrl: 'https://himex.duckdns.org',
  explorerApiUrl: 'https://explorerhimex.duckdns.org/api/v1',
  logoUrl: 'https://gateway.pinata.cloud/ipfs/bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy',
  logoIpfsUri: 'ipfs://bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy',
};

const RPC_URLS = {
  himex: HIMEX_CHAIN_META.rpcUrl,
  tataservice: HIMEX_CHAIN_META.rpcUrl,
  eth: process.env.ETH_RPC_URL || 'https://ethereum-rpc.publicnode.com',
  bsc: process.env.BSC_RPC_URL || 'https://bsc-dataseed.bnbchain.org',
  polygon: process.env.POLYGON_RPC_URL || 'https://polygon-bor-rpc.publicnode.com',
  core: process.env.CORE_RPC_URL || 'https://rpc.coredao.org',
};

const RPC_FALLBACKS = {
  himex: [RPC_URLS.himex],
  tataservice: [RPC_URLS.himex],
  eth: [RPC_URLS.eth, 'https://eth.llamarpc.com', 'https://public.1rpc.io/eth'],
  bsc: [
    RPC_URLS.bsc,
    'https://bsc-dataseed.bnbchain.org',
    'https://bsc-dataseed1.binance.org',
    'https://bsc-rpc.publicnode.com',
  ],
  polygon: [RPC_URLS.polygon, 'https://polygon-rpc.com', 'https://public.1rpc.io/matic'],
  core: [RPC_URLS.core, 'https://rpc-core.icecreamswap.com'],
};

app.use(cors());
app.use(express.json({ limit: '256kb' }));

// Rate Limiting for API Security
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', apiLimiter);

// PostgreSQL Pool (Layerbase / Google Cloud SQL)
let pool = null;
let dbInitialized = false;
let dbInitPromise = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
    keepAlive: true,
  });

  pool.on('error', (err) => {
    console.error('[DB] Unexpected PostgreSQL error:', err.message);
  });
} else {
  console.warn('[DB] DATABASE_URL not set. Running in RPC-only mode until DATABASE_URL is configured.');
}

// Helper: JSON-RPC Call with Automatic Fallback
async function callRpc(chain, method, params = []) {
  const candidates = [...new Set(RPC_FALLBACKS[chain] || RPC_FALLBACKS.bsc)];
  let lastError = null;

  for (const rpcUrl of candidates) {
    try {
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method,
          params,
        }),
      });
      if (!response.ok) {
        throw new Error(`RPC HTTP error ${response.status}`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error.message || 'RPC error');
      }
      return data.result;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All RPC endpoints failed');
}

// Helper: Decode ABI String from eth_call
function decodeAbiString(hex) {
  try {
    const clean = (hex || '').replace(/^0x/, '');
    if (clean.length < 128) return null;
    const lengthHex = clean.slice(64, 128);
    const len = parseInt(lengthHex, 16);
    if (!len || len > 100) return null;
    const dataHex = clean.slice(128, 128 + len * 2);
    return Buffer.from(dataHex, 'hex').toString('utf8').replace(/[^\x20-\x7E]/g, '').trim();
  } catch {
    return null;
  }
}

function isValidAddress(addr) {
  return typeof addr === 'string' && /^0x[a-fA-F0-9]{40}$/.test(addr.trim());
}

function isValidTxHash(hash) {
  return typeof hash === 'string' && /^0x[a-fA-F0-9]{64}$/.test(hash.trim());
}

// 0. Serve HIMEX Swap Web DEX static files (../website or ../tataswap-web/public) & Root Status Endpoint
const websiteCandidates = [
  path.join(__dirname, '..', 'website'),
  path.join(__dirname, '..', 'tataswap-web', 'public'),
  path.join(__dirname, 'public'),
];
const websiteDir = websiteCandidates.find((dir) => fs.existsSync(dir)) || websiteCandidates[0];
if (fs.existsSync(websiteDir)) {
  app.use(express.static(websiteDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  }));
}

app.get('/', (req, res) => {
  const indexPath = path.join(websiteDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.sendFile(indexPath);
  }
  res.json({
    status: 'ok',
    protocol: 'HIMEX Swap DEX Backend API',
    chain: HIMEX_CHAIN_META,
    officialFeeReceiver: OFFICIAL_FEE_RECEIVER,
    factoryAddress: TATASWAP_FACTORY_ADDRESS,
    poolAddress: TATASWAP_POOL_ADDRESS,
    endpoints: ['/health', '/api/config', '/api/prices', '/api/market/ohlc', '/api/stats', '/api/tokens', '/api/listings', '/api/rpc/inspect/:address'],
  });
});

// 1. Health Check (Verifies PostgreSQL + Live Blockchain RPC)
app.get('/health', async (req, res) => {
  const status = {
    status: 'ok',
    protocol: 'HIMEX Swap DEX',
    chain: HIMEX_CHAIN_META,
    officialFeeReceiver: OFFICIAL_FEE_RECEIVER,
    factoryAddress: TATASWAP_FACTORY_ADDRESS,
    poolAddress: TATASWAP_POOL_ADDRESS,
    listingFeeUsdt: LISTING_FEE_USDT,
    database: 'not_configured',
    rpc: {},
    timestamp: new Date().toISOString(),
  };

  if (pool) {
    try {
      await pool.query('SELECT 1');
      await ensureDatabaseInitialized();
      status.database = 'connected';
    } catch (err) {
      status.database = `error: ${err.message}`;
    }
  }

  const checks = [
    { key: 'himex', label: 'himexBlock', method: 'eth_blockNumber', isHex: true },
    { key: 'eth', label: 'ethBlock', method: 'eth_blockNumber', isHex: true },
    { key: 'bsc', label: 'bscBlock', method: 'eth_blockNumber', isHex: true },
    { key: 'polygon', label: 'polygonBlock', method: 'eth_blockNumber', isHex: true },
    { key: 'core', label: 'coreBlock', method: 'eth_blockNumber', isHex: true },
  ];

  await Promise.all(
    checks.map(async (c) => {
      try {
        const resVal = await callRpc(c.key, c.method);
        status.rpc[c.label] = c.isHex ? parseInt(resVal, 16) : resVal;
      } catch (err) {
        status.rpc[`${c.key}Error`] = err.message;
      }
    })
  );

  res.json(status);
});

// 1b. Public Web DEX Runtime Config (WalletConnect Project ID & Protocol Constants)
app.get('/api/config', (req, res) => {
  res.json({
    protocolName: 'HIMEX Swap',
    chain: HIMEX_CHAIN_META,
    walletConnectProjectId: (process.env.WALLETCONNECT_PROJECT_ID || '58ad26007a1212b3406b582c93228d50').trim(),
    officialFeeReceiver: OFFICIAL_FEE_RECEIVER,
    officialOwnerWallet: OFFICIAL_OWNER_WALLET,
    listingFeeUsdt: LISTING_FEE_USDT,
    factoryAddress: TATASWAP_FACTORY_ADDRESS,
    poolAddress: TATASWAP_POOL_ADDRESS,
    contracts: {
      factory: TATASWAP_FACTORY_ADDRESS,
      pool: TATASWAP_POOL_ADDRESS,
      router: TATASWAP_ROUTER_ADDRESS,
      whmx: WHMX_ADDRESS,
      wtata: WHMX_ADDRESS,
      listingFee: OFFICIAL_LISTING_FEE_ADDRESS,
      feeManager: OFFICIAL_FEE_MANAGER_ADDRESS,
      usdt: OFFICIAL_USDT_TOKEN_ADDRESS,
      hmxToken: OFFICIAL_HMX_TOKEN_ADDRESS,
    },
    bridge: {
      feeBps: BRIDGE_FEE_BPS,
      autoRelayerEnabled: Boolean(BRIDGE_RELAYER_PRIVATE_KEY && ethers),
      custodyWallet: OFFICIAL_FEE_RECEIVER,
      vaults: getBridgeVaults(),
      chains: BRIDGE_CHAINS,
    },
  });
});

// 2. Live On-Chain Token Contract Inspection via Mainnet RPCs
app.get('/api/rpc/inspect/:address', async (req, res) => {
  const address = req.params.address.trim();
  const chain = RPC_URLS[req.query.chain] ? req.query.chain : 'himex';

  if (!isValidAddress(address)) {
    return res.status(400).json({ error: 'Invalid 0x contract address format.' });
  }

  try {
    const bytecode = await callRpc(chain, 'eth_getCode', [address, 'latest']);
    const isContract = bytecode && bytecode !== '0x' && bytecode.length > 2;

    if (!isContract) {
      return res.status(404).json({ error: 'No smart contract found at this address on selected network.' });
    }

    const [nameHex, symbolHex, decimalsHex] = await Promise.all([
      callRpc(chain, 'eth_call', [{ to: address, data: '0x06fdde03' }, 'latest']).catch(() => null),
      callRpc(chain, 'eth_call', [{ to: address, data: '0x95d89b41' }, 'latest']).catch(() => null),
      callRpc(chain, 'eth_call', [{ to: address, data: '0x313ce567' }, 'latest']).catch(() => null),
    ]);

    const name = decodeAbiString(nameHex) || 'Unknown Token';
    const symbol = decodeAbiString(symbolHex) || 'TKN';
    const decimals = decimalsHex && decimalsHex !== '0x' ? parseInt(decimalsHex, 16) : 18;

    res.json({
      address,
      chain,
      name,
      symbol,
      decimals,
      contractBytecodeExists: true,
    });
  } catch (err) {
    res.status(502).json({ error: `RPC inspection failed: ${err.message}` });
  }
});

// 2b. Live Market Prices (Binance Data Vision + CoinGecko + CryptoCompare fallback with 20s cache)
let priceCache = { data: null, updatedAt: 0 };

async function fetchLivePrices() {
  const now = Date.now();
  if (priceCache.data && now - priceCache.updatedAt < 20000) {
    return priceCache.data;
  }

  const prices = {
    HMX: { usd: 1.45, change24h: 4.2, source: 'protocol_pool' },
    TATA: { usd: 1.45, change24h: 4.2, source: 'protocol_pool' },
    USDT: { usd: 1.0, change24h: 0.0, source: 'peg' },
  };

  // 1. Binance Public Market Data API (No API key, high rate limit)
  try {
    const binRes = await fetch(
      'https://data-api.binance.vision/api/v3/ticker/24hr?symbols=' +
        encodeURIComponent(JSON.stringify(['ETHUSDT', 'BNBUSDT', 'POLUSDT', 'BTCUSDT', 'CAKEUSDT']))
    );
    if (binRes.ok) {
      const rows = await binRes.json();
      const mapSym = { ETHUSDT: 'ETH', BNBUSDT: 'BNB', POLUSDT: 'POL', BTCUSDT: 'BTCB', CAKEUSDT: 'CAKE' };
      if (Array.isArray(rows)) {
        for (const row of rows) {
          const sym = mapSym[row.symbol];
          const usd = parseFloat(row.lastPrice);
          const chg = parseFloat(row.priceChangePercent || '0');
          if (sym && usd > 0) {
            prices[sym] = { usd, change24h: chg, source: 'binance' };
          }
        }
      }
    }
  } catch (err) {
    console.warn('[Prices] Binance Data Vision skipped:', err.message);
  }

  // 2. CoinGecko (fills CORE + any missing tokens)
  if (!prices.CORE || !prices.ETH || !prices.BNB || !prices.POL) {
    try {
      const cgRes = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,polygon-ecosystem-token,matic-network,coredaoorg,tether&vs_currencies=usd&include_24hr_change=true'
      );
      if (cgRes.ok) {
        const cg = await cgRes.json();
        if (!prices.ETH && cg.ethereum?.usd) prices.ETH = { usd: cg.ethereum.usd, change24h: cg.ethereum.usd_24h_change || 0, source: 'coingecko' };
        if (!prices.BNB && cg.binancecoin?.usd) prices.BNB = { usd: cg.binancecoin.usd, change24h: cg.binancecoin.usd_24h_change || 0, source: 'coingecko' };
        const polObj = cg['polygon-ecosystem-token'] || cg['matic-network'];
        if (!prices.POL && polObj?.usd) prices.POL = { usd: polObj.usd, change24h: polObj.usd_24h_change || 0, source: 'coingecko' };
        if (!prices.CORE && cg.coredaoorg?.usd) prices.CORE = { usd: cg.coredaoorg.usd, change24h: cg.coredaoorg.usd_24h_change || 0, source: 'coingecko' };
        if (cg.tether?.usd) prices.USDT = { usd: cg.tether.usd, change24h: cg.tether.usd_24h_change || 0, source: 'coingecko' };
      }
    } catch (err) {
      console.warn('[Prices] CoinGecko fetch skipped:', err.message);
    }
  }

  // 3. CryptoCompare fallback for any remaining missing tokens
  if (!prices.ETH || !prices.BNB || !prices.CORE || !prices.POL) {
    try {
      const ccRes = await fetch(
        'https://min-api.cryptocompare.com/data/pricemultifull?fsyms=ETH,BNB,POL,CORE,USDT&tsyms=USD'
      );
      if (ccRes.ok) {
        const cc = await ccRes.json();
        const raw = cc.RAW || {};
        for (const sym of ['ETH', 'BNB', 'POL', 'CORE', 'USDT']) {
          if (!prices[sym] && raw[sym]?.USD?.PRICE) {
            prices[sym] = {
              usd: raw[sym].USD.PRICE,
              change24h: raw[sym].USD.CHANGEPCT24HOUR || 0,
              source: 'cryptocompare',
            };
          }
        }
      }
    } catch (err) {
      console.warn('[Prices] CryptoCompare fetch skipped:', err.message);
    }
  }

  const result = {
    prices,
    updatedAt: new Date(now).toISOString(),
  };
  if (prices.ETH || prices.BNB || prices.POL) {
    priceCache = { data: result, updatedAt: now };
  }
  return result;
}

app.get('/api/prices', async (req, res) => {
  try {
    const data = await fetchLivePrices();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: `Failed to fetch live prices: ${err.message}` });
  }
});

// 2c. Historical OHLC Market Data for Swap Charts (Binance Data Vision + CryptoCompare + CoinGecko + Cross-Pairs)
const ohlcCache = new Map();
const INTERVAL_MS = {
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
};

function normalizeOhlcSymbol(sym) {
  const s = String(sym || 'BNB').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s === 'NATIVEHMX' || s === 'WHMX' || s === 'NATIVETATA' || s === 'WTATA' || s === 'TATA') return 'HMX';
  if (s === 'BTCB' || s === 'WBTC') return 'BTC';
  if (s === 'WETH') return 'ETH';
  if (s === 'WBNB') return 'BNB';
  if (s === 'MATIC' || s === 'WMATIC' || s === 'WPOL') return 'POL';
  if (s === 'WCORE') return 'CORE';
  return s || 'BNB';
}

function buildFlatStableCandles(price, interval, limit) {
  const step = INTERVAL_MS[interval] || INTERVAL_MS['1h'];
  const nowAligned = Math.floor(Date.now() / step) * step;
  const candles = [];
  for (let i = limit - 1; i >= 0; i--) {
    candles.push({
      timestamp: nowAligned - i * step,
      open: price,
      high: price,
      low: price,
      close: price,
      volume: 125000,
    });
  }
  return candles;
}

function buildAnchoredProtocolCandles(symbol, spotPrice, interval, limit) {
  const step = INTERVAL_MS[interval] || INTERVAL_MS['1h'];
  const nowAligned = Math.floor(Date.now() / step) * step;
  const seedBase = symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const candles = [];
  let prevClose = spotPrice * 0.965;
  for (let i = 0; i < limit; i++) {
    const progress = (i + 1) / limit;
    const wave = Math.sin((i + seedBase) * 0.42) * 0.012 + Math.cos((i + seedBase) * 0.19) * 0.008;
    const open = i === 0 ? prevClose : candles[i - 1].close;
    let close = spotPrice * (0.965 + 0.035 * progress) * (1 + wave);
    if (i === limit - 1) close = spotPrice;
    const spread = Math.abs(close - open) + spotPrice * (0.0035 + ((i + seedBase) % 5) * 0.0012);
    const high = Math.max(open, close) + spread * 0.55;
    const low = Math.max(0.000001, Math.min(open, close) - spread * 0.45);
    const volume = 18000 + ((i * 7919 + seedBase * 131) % 24000);
    candles.push({
      timestamp: nowAligned - (limit - 1 - i) * step,
      open: Number(open.toFixed(6)),
      high: Number(high.toFixed(6)),
      low: Number(low.toFixed(6)),
      close: Number(close.toFixed(6)),
      volume,
    });
    prevClose = close;
  }
  return candles;
}

async function fetchSymbolUsdOhlc(rawSymbol, interval, limit) {
  const sym = normalizeOhlcSymbol(rawSymbol);
  if (sym === 'USDT' || sym === 'USDC' || sym === 'BUSD' || sym === 'DAI') {
    return { source: 'peg', candles: buildFlatStableCandles(1.0, interval, limit) };
  }

  // 1. Binance Data Vision Klines (no API key required)
  const binancePair = {
    ETH: 'ETHUSDT',
    BNB: 'BNBUSDT',
    POL: 'POLUSDT',
    BTC: 'BTCUSDT',
    CAKE: 'CAKEUSDT',
  }[sym];

  if (binancePair) {
    try {
      const url = `https://data-api.binance.vision/api/v3/klines?symbol=${binancePair}&interval=${encodeURIComponent(interval)}&limit=${limit}`;
      const binRes = await fetch(url);
      if (binRes.ok) {
        const rows = await binRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const candles = rows.map((r) => ({
            timestamp: Number(r[0]),
            open: parseFloat(r[1]),
            high: parseFloat(r[2]),
            low: parseFloat(r[3]),
            close: parseFloat(r[4]),
            volume: parseFloat(r[5]) || 0,
          })).filter((c) => c.open > 0 && c.close > 0);
          if (candles.length > 0) {
            return { source: 'binance', candles };
          }
        }
      }
    } catch (err) {
      console.warn(`[OHLC] Binance klines failed for ${sym}:`, err.message);
    }
  }

  // 2. CryptoCompare Historical OHLCV (covers CORE + fallback for majors)
  if (['CORE', 'ETH', 'BNB', 'POL', 'BTC', 'CAKE'].includes(sym)) {
    try {
      let endpoint = `https://min-api.cryptocompare.com/data/v2/histohour?fsym=${sym}&tsym=USD&limit=${limit - 1}`;
      if (interval === '15m') {
        endpoint = `https://min-api.cryptocompare.com/data/v2/histominute?fsym=${sym}&tsym=USD&aggregate=15&limit=${limit - 1}`;
      } else if (interval === '4h') {
        endpoint = `https://min-api.cryptocompare.com/data/v2/histohour?fsym=${sym}&tsym=USD&aggregate=4&limit=${limit - 1}`;
      } else if (interval === '1d') {
        endpoint = `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${sym}&tsym=USD&limit=${limit - 1}`;
      }
      const ccRes = await fetch(endpoint);
      if (ccRes.ok) {
        const json = await ccRes.json();
        const rows = json?.Data?.Data;
        if (Array.isArray(rows) && rows.length > 0) {
          const candles = rows
            .map((r) => ({
              timestamp: Number(r.time) * 1000,
              open: Number(r.open),
              high: Number(r.high),
              low: Number(r.low),
              close: Number(r.close),
              volume: Number(r.volumefrom || r.volumeto || 0),
            }))
            .filter((c) => c.open > 0 && c.close > 0);
          if (candles.length > 0) {
            return { source: 'cryptocompare', candles };
          }
        }
      }
    } catch (err) {
      console.warn(`[OHLC] CryptoCompare failed for ${sym}:`, err.message);
    }
  }

  // 3. CoinGecko OHLC fallback
  const cgId = {
    ETH: 'ethereum',
    BNB: 'binancecoin',
    POL: 'polygon-ecosystem-token',
    CORE: 'coredaoorg',
    BTC: 'bitcoin',
    CAKE: 'pancakeswap-token',
  }[sym];
  if (cgId) {
    try {
      const days = interval === '1d' ? '30' : '1';
      const cgRes = await fetch(`https://api.coingecko.com/api/v3/coins/${cgId}/ohlc?vs_currency=usd&days=${days}`);
      if (cgRes.ok) {
        const rows = await cgRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const candles = rows.slice(-limit).map((r) => ({
            timestamp: Number(r[0]),
            open: Number(r[1]),
            high: Number(r[2]),
            low: Number(r[3]),
            close: Number(r[4]),
            volume: 0,
          }));
          if (candles.length > 0) {
            return { source: 'coingecko', candles };
          }
        }
      }
    } catch (err) {
      console.warn(`[OHLC] CoinGecko OHLC failed for ${sym}:`, err.message);
    }
  }

  // 4. Protocol / DB fallback anchored to live spot price (e.g., TATA or custom listed tokens)
  let spotPrice = 1.45;
  try {
    const live = await fetchLivePrices();
    if (live?.prices?.[sym]?.usd) {
      spotPrice = Number(live.prices[sym].usd);
    } else if (pool) {
      const dbRow = await pool.query('SELECT price_usd FROM tokens WHERE UPPER(symbol) = $1 LIMIT 1', [sym]);
      if (dbRow.rows[0]?.price_usd && Number(dbRow.rows[0].price_usd) > 0) {
        spotPrice = Number(dbRow.rows[0].price_usd);
      }
    }
  } catch {}

  return {
    source: 'protocol_pool',
    candles: buildAnchoredProtocolCandles(sym, spotPrice, interval, limit),
  };
}

function combineOhlcPair(baseSeries, quoteSeries, baseSym, quoteSym, interval, limit) {
  if (baseSym === quoteSym) {
    return {
      source: 'parity',
      candles: buildFlatStableCandles(1.0, interval, limit),
    };
  }
  if (quoteSeries.source === 'peg') {
    return baseSeries;
  }

  const bList = baseSeries.candles;
  const qList = quoteSeries.candles;
  const len = Math.min(bList.length, qList.length);
  const bSlice = bList.slice(-len);
  const qSlice = qList.slice(-len);

  const combined = [];
  for (let i = 0; i < len; i++) {
    const b = bSlice[i];
    const q = qSlice[i];
    if (!q || q.open <= 0 || q.close <= 0) continue;
    const open = b.open / q.open;
    const close = b.close / q.close;
    const rawHigh = b.high / (q.low > 0 ? q.low : q.close);
    const rawLow = b.low / (q.high > 0 ? q.high : q.close);
    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const high = Math.min(Math.max(bodyMax, rawHigh), bodyMax * 1.04);
    const low = Math.max(Math.min(bodyMin, rawLow), bodyMin * 0.96);
    combined.push({
      timestamp: b.timestamp,
      open,
      high,
      low,
      close,
      volume: b.volume || 0,
    });
  }

  return {
    source: baseSeries.source === quoteSeries.source ? baseSeries.source : `${baseSeries.source}/${quoteSeries.source}`,
    candles: combined,
  };
}

app.get('/api/market/ohlc', async (req, res) => {
  const rawBase = String(req.query.base || 'BNB').trim().toUpperCase();
  const rawQuote = String(req.query.quote || 'USDT').trim().toUpperCase();
  const interval = INTERVAL_MS[req.query.interval] ? String(req.query.interval) : '1h';
  const limit = Math.max(12, Math.min(120, parseInt(String(req.query.limit || '48'), 10) || 48));

  const cacheKey = `${rawBase}_${rawQuote}_${interval}_${limit}`;
  const cached = ohlcCache.get(cacheKey);
  if (cached && Date.now() - cached.updatedAt < 30000) {
    return res.json(cached.payload);
  }

  try {
    const [baseSeries, quoteSeries] = await Promise.all([
      fetchSymbolUsdOhlc(rawBase, interval, limit),
      fetchSymbolUsdOhlc(rawQuote, interval, limit),
    ]);

    const merged = combineOhlcPair(
      baseSeries,
      quoteSeries,
      normalizeOhlcSymbol(rawBase),
      normalizeOhlcSymbol(rawQuote),
      interval,
      limit
    );

    const candles = merged.candles;
    const first = candles[0];
    const last = candles[candles.length - 1];
    const currentPrice = last ? last.close : 0;
    const changePercent = first && first.open > 0 ? ((currentPrice - first.open) / first.open) * 100 : 0;
    const high = candles.length ? Math.max(...candles.map((c) => c.high)) : 0;
    const low = candles.length ? Math.min(...candles.map((c) => c.low)) : 0;

    const payload = {
      pair: `${rawBase}/${rawQuote}`,
      base: rawBase,
      quote: rawQuote,
      interval,
      source: merged.source,
      currentPrice,
      changePercent,
      high,
      low,
      candles,
      updatedAt: new Date().toISOString(),
    };

    ohlcCache.set(cacheKey, { payload, updatedAt: Date.now() });
    res.json(payload);
  } catch (err) {
    res.status(502).json({ error: `Failed to fetch OHLC data: ${err.message}` });
  }
});

// 3. Protocol Statistics API
app.get('/api/stats', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'Database not configured. Set DATABASE_URL in environment.' });
  }

  try {
    await ensureDatabaseInitialized();
    const [tokensCount, poolsStats, listingsStats, swapsCount] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS total FROM tokens'),
      pool.query('SELECT COUNT(*)::int AS count, COALESCE(SUM(tvl_usd), 0)::float AS tvl, COALESCE(SUM(volume_24h), 0)::float AS vol FROM liquidity_pools'),
      pool.query('SELECT COUNT(*)::int AS count, COALESCE(SUM(fee_paid), 0)::float AS total_fees FROM token_listings'),
      pool.query('SELECT COUNT(*)::int AS total FROM swaps'),
    ]);

    res.json({
      totalListedTokens: tokensCount.rows[0].total,
      activePools: poolsStats.rows[0].count,
      tvlUsd: poolsStats.rows[0].tvl,
      volume24hUsd: poolsStats.rows[0].vol,
      totalSwaps: swapsCount.rows[0].total,
      totalListingEvents: listingsStats.rows[0].count,
      totalListingFeesCollectedUsdt: listingsStats.rows[0].total_fees,
      officialFeeReceiver: OFFICIAL_FEE_RECEIVER,
      officialOwnerWallet: OFFICIAL_OWNER_WALLET,
      factoryAddress: TATASWAP_FACTORY_ADDRESS,
      poolAddress: TATASWAP_POOL_ADDRESS,
      listingFeeUsdt: LISTING_FEE_USDT,
      ownerListingFeeUsdt: 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Tokens Explorer API
app.get('/api/tokens', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'Database not configured. Set DATABASE_URL in environment.' });
  }

  const { query, verified } = req.query;
  try {
    await ensureDatabaseInitialized();
    let sql = 'SELECT * FROM tokens WHERE 1=1';
    const params = [];

    if (query) {
      params.push(`%${query.trim()}%`);
      sql += ` AND (name ILIKE $${params.length} OR symbol ILIKE $${params.length} OR address ILIKE $${params.length})`;
    }
    if (verified === 'true') {
      sql += ' AND is_verified = TRUE';
    }
    sql += ' ORDER BY liquidity_usd DESC, created_at DESC LIMIT 100';

    const [result, livePricePayload] = await Promise.all([
      pool.query(sql, params),
      fetchLivePrices().catch(() => null),
    ]);
    const liveMap = livePricePayload?.prices || {};
    const enrichedTokens = result.rows.map((row) => {
      const live = liveMap[String(row.symbol || '').toUpperCase()];
      return live ? { ...row, price_usd: live.usd, change_24h: live.change24h } : row;
    });
    res.json({ count: enrichedTokens.length, tokens: enrichedTokens });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Single Token Details API
app.get('/api/tokens/:address', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'Database not configured. Set DATABASE_URL in environment.' });
  }
  const address = req.params.address.trim();
  if (!isValidAddress(address)) {
    return res.status(400).json({ error: 'Invalid token address.' });
  }

  try {
    await ensureDatabaseInitialized();
    const result = await pool.query('SELECT * FROM tokens WHERE LOWER(address) = LOWER($1)', [address]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Token not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Recent Token Listing Fee Payments
app.get('/api/listings', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'Database not configured. Set DATABASE_URL in environment.' });
  }
  try {
    await ensureDatabaseInitialized();
    const result = await pool.query(
      'SELECT * FROM token_listings ORDER BY timestamp DESC LIMIT 50'
    );
    res.json({ count: result.rows.length, listings: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6b. Check Effective Listing Fee for a Wallet (Owner = 0 USDT)
app.get('/api/listing-fee/:wallet', (req, res) => {
  const wallet = req.params.wallet.trim();
  const exempt = isOwnerWallet(wallet);
  res.json({
    wallet,
    isOwnerExempt: exempt,
    feeUsdt: exempt ? 0 : LISTING_FEE_USDT,
    feeReceiver: OFFICIAL_FEE_RECEIVER,
  });
});

// 7. Index Verified On-Chain Token Listing Event (Requires valid TxHash verified via RPC)
app.post('/api/events/token-listed', async (req, res) => {
  if (!pool) {
    return res.status(503).json({ error: 'Database not configured. Set DATABASE_URL in environment.' });
  }

  const { tokenAddress, name, symbol, decimals, listedBy, feePaid, feeReceiver, txHash, chain } = req.body;

  if (!isValidAddress(tokenAddress) || !isValidAddress(listedBy) || !isValidTxHash(txHash)) {
    return res.status(400).json({ error: 'Invalid tokenAddress, listedBy, or txHash format.' });
  }

  const ownerExempt = isOwnerWallet(listedBy);
  if (!ownerExempt && (!feeReceiver || feeReceiver.trim().toLowerCase() !== OFFICIAL_FEE_RECEIVER)) {
    return res.status(400).json({
      error: `Fee receiver must match official DEX wallet: ${OFFICIAL_FEE_RECEIVER}`,
    });
  }

  const cleanTokenAddress = tokenAddress.trim();
  const cleanListedBy = listedBy.trim();
  const cleanTxHash = txHash.trim();
  const cleanName = String(name || 'Custom Token').trim().slice(0, 100) || 'Custom Token';
  const cleanSymbol = String(symbol || 'TKN').trim().toUpperCase().slice(0, 20) || 'TKN';
  const cleanDecimals = Number.isFinite(parseInt(decimals, 10))
    ? Math.max(0, Math.min(36, parseInt(decimals, 10)))
    : 18;
  const effectiveFeePaid = ownerExempt ? 0 : (parseFloat(feePaid) || LISTING_FEE_USDT);

  try {
    await ensureDatabaseInitialized();
  } catch (err) {
    return res.status(503).json({ error: `Database initialization failed: ${err.message}` });
  }

  const client = await pool.connect();
  try {
    // Verify transaction actually exists and succeeded on-chain via Mainnet RPC
    const targetChain = RPC_URLS[chain] ? chain : 'himex';
    const receipt = await callRpc(targetChain, 'eth_getTransactionReceipt', [cleanTxHash]);
    if (!receipt || receipt.status !== '0x1') {
      return res.status(400).json({ error: 'Transaction not found or reverted on blockchain.' });
    }
    const blockNumber = parseInt(receipt.blockNumber, 16);

    await client.query('BEGIN');

    const existingToken = await client.query(
      'SELECT address FROM tokens WHERE LOWER(address) = LOWER($1) LIMIT 1',
      [cleanTokenAddress]
    );
    if (existingToken.rows.length === 0) {
      await client.query(
        `INSERT INTO tokens (address, name, symbol, decimals, is_verified, listed_by, listing_tx_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (address) DO NOTHING`,
        [cleanTokenAddress, cleanName, cleanSymbol, cleanDecimals, ownerExempt, cleanListedBy, cleanTxHash]
      );
    }

    const listingResult = await client.query(
      `INSERT INTO token_listings (token_address, name, symbol, decimals, listed_by, fee_paid, fee_receiver, tx_hash, block_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (tx_hash) DO NOTHING
       RETURNING *`,
      [
        cleanTokenAddress,
        cleanName,
        cleanSymbol,
        cleanDecimals,
        cleanListedBy,
        effectiveFeePaid,
        OFFICIAL_FEE_RECEIVER,
        cleanTxHash,
        blockNumber,
      ]
    );

    let listingRow = listingResult.rows[0] || null;
    let duplicate = false;
    if (!listingRow) {
      duplicate = true;
      const existingListing = await client.query(
        'SELECT * FROM token_listings WHERE LOWER(tx_hash) = LOWER($1) LIMIT 1',
        [cleanTxHash]
      );
      listingRow = existingListing.rows[0] || null;
    }

    await client.query('COMMIT');
    res.status(duplicate ? 200 : 201).json({
      success: true,
      duplicate,
      ownerFeeExempt: ownerExempt,
      listing: listingRow,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ==========================================
// 8. CROSS-CHAIN BRIDGE ENGINE (RPC VERIFIER + AUTO RELAYER)
// ==========================================
const BRIDGE_FEE_BPS = Math.max(0, Math.min(500, parseInt(process.env.BRIDGE_FEE_BPS || '10', 10) || 10));
const BRIDGE_RELAYER_PRIVATE_KEY = (process.env.BRIDGE_RELAYER_PRIVATE_KEY || '').trim();
const ERC20_TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const memoryBridgeTransfers = new Map();

const BRIDGE_CHAINS = {
  himex: {
    key: 'himex',
    rpcKey: 'himex',
    name: 'HIMEX Smart Chain',
    chainId: 810161,
    nativeSymbol: 'HMX',
    explorer: 'https://explorerhimex.duckdns.org',
    explorerApi: 'https://explorerhimex.duckdns.org/api/v1',
    infoUrl: 'https://himex.duckdns.org',
    logoUrl: HIMEX_CHAIN_META.logoUrl,
    tokens: {
      HMX: { address: null, isNative: true, decimals: 18 },
      WHMX: { address: WHMX_ADDRESS, isNative: false, decimals: 18 },
      USDT: { address: OFFICIAL_USDT_TOKEN_ADDRESS, isNative: false, decimals: 18 },
    },
  },
  bsc_mainnet: {
    key: 'bsc_mainnet',
    rpcKey: 'bsc',
    name: 'BNB Smart Chain',
    chainId: 56,
    nativeSymbol: 'BNB',
    explorer: 'https://bscscan.com',
    tokens: {
      BNB: { address: null, isNative: true, decimals: 18 },
      USDT: { address: '0x55d398326f99059fF775485246999027B3197955', isNative: false, decimals: 18 },
      ETH: { address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8', isNative: false, decimals: 18 },
      BTCB: { address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c', isNative: false, decimals: 18 },
      CAKE: { address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', isNative: false, decimals: 18 },
    },
  },
  eth_mainnet: {
    key: 'eth_mainnet',
    rpcKey: 'eth',
    name: 'Ethereum Mainnet',
    chainId: 1,
    nativeSymbol: 'ETH',
    explorer: 'https://etherscan.io',
    tokens: {
      ETH: { address: null, isNative: true, decimals: 18 },
      USDT: { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', isNative: false, decimals: 6 },
    },
  },
  polygon_mainnet: {
    key: 'polygon_mainnet',
    rpcKey: 'polygon',
    name: 'Polygon Mainnet',
    chainId: 137,
    nativeSymbol: 'POL',
    explorer: 'https://polygonscan.com',
    tokens: {
      POL: { address: null, isNative: true, decimals: 18 },
      USDT: { address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', isNative: false, decimals: 6 },
    },
  },
  core_mainnet: {
    key: 'core_mainnet',
    rpcKey: 'core',
    name: 'Core Blockchain',
    chainId: 1116,
    nativeSymbol: 'CORE',
    explorer: 'https://scan.coredao.org',
    tokens: {
      CORE: { address: null, isNative: true, decimals: 18 },
      USDT: { address: '0x900101d06A7426441Ae63e9AB3B9b0F63Be145F1', isNative: false, decimals: 6 },
    },
  },
};

function normalizeBridgeChainKey(chainKey) {
  const clean = String(chainKey || '').trim().toLowerCase();
  return clean === 'tataservice' ? 'himex' : clean;
}

function getBridgeVaults() {
  return {
    himex: OFFICIAL_BRIDGE_VAULT_HIMEX,
    bsc_mainnet: (process.env.BRIDGE_VAULT_BSC || OFFICIAL_FEE_RECEIVER).trim(),
    eth_mainnet: (process.env.BRIDGE_VAULT_ETH || OFFICIAL_FEE_RECEIVER).trim(),
    polygon_mainnet: (process.env.BRIDGE_VAULT_POLYGON || OFFICIAL_FEE_RECEIVER).trim(),
    core_mainnet: (process.env.BRIDGE_VAULT_CORE || OFFICIAL_FEE_RECEIVER).trim(),
  };
}

function resolveBridgeToken(chainKey, symbol) {
  const normKey = normalizeBridgeChainKey(chainKey);
  const chain = BRIDGE_CHAINS[normKey];
  if (!chain) return null;
  const upper = String(symbol || '').trim().toUpperCase();
  if (chain.tokens[upper]) return { symbol: upper, ...chain.tokens[upper] };
  if ((upper === 'HMX' || upper === 'TATA') && normKey === 'himex') return { symbol: 'HMX', ...chain.tokens.HMX };
  if ((upper === 'WHMX' || upper === 'WTATA') && normKey === 'himex') return { symbol: 'WHMX', ...chain.tokens.WHMX };
  return null;
}

async function computeBridgeQuote({ sourceChain, destChain, sourceSymbol, destSymbol, amountIn, sender }) {
  const normSource = normalizeBridgeChainKey(sourceChain);
  const normDest = normalizeBridgeChainKey(destChain);
  const srcMeta = BRIDGE_CHAINS[normSource];
  const dstMeta = BRIDGE_CHAINS[normDest];
  if (!srcMeta || !dstMeta) throw new Error('Unsupported source or destination blockchain.');
  if (normSource === normDest) throw new Error('Source and destination chains must be different.');

  const srcTok = resolveBridgeToken(normSource, sourceSymbol);
  const dstTok = resolveBridgeToken(normDest, destSymbol);
  if (!srcTok || !dstTok) throw new Error('Selected token is not supported on that chain.');

  const numIn = parseFloat(amountIn);
  if (!Number.isFinite(numIn) || numIn <= 0) throw new Error('Amount must be greater than 0.');

  const pricePayload = await fetchLivePrices().catch(() => ({ prices: {} }));
  const prices = pricePayload?.prices || {};
  const pIn = prices[srcTok.symbol]?.usd || (srcTok.symbol === 'USDT' ? 1 : (srcTok.symbol === 'HMX' || srcTok.symbol === 'WHMX' || srcTok.symbol === 'TATA') ? 1.45 : 1);
  const pOut = prices[dstTok.symbol]?.usd || (dstTok.symbol === 'USDT' ? 1 : (dstTok.symbol === 'HMX' || dstTok.symbol === 'WHMX' || dstTok.symbol === 'TATA') ? 1.45 : 1);

  const feeBps = isOwnerWallet(sender) ? 0 : BRIDGE_FEE_BPS;
  const feeAmount = Number(((numIn * feeBps) / 10000).toFixed(8));
  const netIn = Math.max(0, numIn - feeAmount);
  const usdValue = netIn * pIn;
  const amountOut = Number((pOut > 0 ? usdValue / pOut : netIn).toFixed(6));
  const vaultAddress = getBridgeVaults()[normSource] || OFFICIAL_FEE_RECEIVER;

  return {
    sourceChain: normSource,
    sourceChainId: srcMeta.chainId,
    destChain: normDest,
    destChainId: dstMeta.chainId,
    sourceSymbol: srcTok.symbol,
    sourceTokenAddress: srcTok.address,
    sourceDecimals: srcTok.decimals,
    sourceIsNative: srcTok.isNative,
    destSymbol: dstTok.symbol,
    destTokenAddress: dstTok.address,
    destDecimals: dstTok.decimals,
    destIsNative: dstTok.isNative,
    amountIn: numIn,
    feeBps,
    feeAmount,
    amountOut,
    usdValue: Number(usdValue.toFixed(2)),
    rate: Number((pOut > 0 ? pIn / pOut : 1).toFixed(6)),
    vaultAddress,
    autoRelayerEnabled: Boolean(BRIDGE_RELAYER_PRIVATE_KEY && ethers),
  };
}

async function verifySourceChainTx(chainKey, txHash, expectedVault, expectedSender, sourceToken) {
  const chain = BRIDGE_CHAINS[normalizeBridgeChainKey(chainKey)];
  if (!chain) throw new Error('Invalid source chain');

  const [receipt, tx, latestHex] = await Promise.all([
    callRpc(chain.rpcKey, 'eth_getTransactionReceipt', [txHash]).catch(() => null),
    callRpc(chain.rpcKey, 'eth_getTransactionByHash', [txHash]).catch(() => null),
    callRpc(chain.rpcKey, 'eth_blockNumber', []).catch(() => null),
  ]);

  if (!tx) {
    return { found: false, confirmed: false, confirmations: 0, status: 'verifying_source', error: null };
  }
  if (expectedSender && tx.from && tx.from.toLowerCase() !== expectedSender.toLowerCase()) {
    throw new Error('Transaction sender does not match connected wallet.');
  }
  if (!receipt) {
    return { found: true, confirmed: false, confirmations: 0, status: 'pending_confirmations', error: null };
  }
  if (receipt.status !== '0x1') {
    return { found: true, confirmed: false, confirmations: 0, status: 'failed_on_source', error: 'Source transaction reverted on-chain.' };
  }

  const blockNum = parseInt(receipt.blockNumber, 16) || 0;
  const latestNum = latestHex ? parseInt(latestHex, 16) : blockNum;
  const confirmations = Math.max(1, latestNum - blockNum + 1);

  const vaultLower = expectedVault.toLowerCase();
  const toLower = (tx.to || '').toLowerCase();
  let destinationMatched = toLower === vaultLower;

  if (!destinationMatched && !sourceToken.isNative && Array.isArray(receipt.logs)) {
    const tokenAddrLower = (sourceToken.address || '').toLowerCase();
    destinationMatched = receipt.logs.some((log) => {
      if (!log || (log.address || '').toLowerCase() !== tokenAddrLower) return false;
      const topics = log.topics || [];
      if (String(topics[0] || '').toLowerCase() !== ERC20_TRANSFER_TOPIC) return false;
      const recipientTopic = '0x' + String(topics[2] || '').slice(-40).toLowerCase();
      return recipientTopic === vaultLower;
    });
  }

  if (!destinationMatched) {
    throw new Error(`Transaction did not transfer funds to the HIMEX Swap Bridge Vault (${expectedVault}).`);
  }

  return {
    found: true,
    confirmed: true,
    confirmations,
    status: 'verified_awaiting_release',
    error: null,
  };
}

async function tryAutoRelayTransfer(record) {
  if (!BRIDGE_RELAYER_PRIVATE_KEY || !ethers) return record;
  if (record.dest_tx_hash || record.status === 'completed') return record;

  const destMeta = BRIDGE_CHAINS[normalizeBridgeChainKey(record.dest_chain)];
  if (!destMeta) return record;
  const dstTok = resolveBridgeToken(record.dest_chain, record.dest_token_symbol);
  if (!dstTok) return record;

  const rpcUrl = RPC_URLS[destMeta.rpcKey];
  if (!rpcUrl) return record;

  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(BRIDGE_RELAYER_PRIVATE_KEY, provider);
    const amountStr = Number(record.amount_out).toFixed(Math.min(8, dstTok.decimals));
    const amountUnits = ethers.parseUnits(amountStr, dstTok.decimals);
    const vaults = getBridgeVaults();
    const destVault = vaults[normalizeBridgeChainKey(record.dest_chain)];
    let txResponse;

    if (destVault && destVault.toLowerCase() !== OFFICIAL_FEE_RECEIVER) {
      const vaultAbi = [
        'function releaseNative(bytes32 depositId, address payable recipient, uint256 amount) external',
        'function releaseToken(bytes32 depositId, address token, address recipient, uint256 amount) external',
      ];
      const contract = new ethers.Contract(destVault, vaultAbi, wallet);
      const depositIdBytes32 = ethers.id(record.bridge_id);
      if (dstTok.isNative) {
        txResponse = await contract.releaseNative(depositIdBytes32, record.recipient_address, amountUnits);
      } else {
        txResponse = await contract.releaseToken(depositIdBytes32, dstTok.address, record.recipient_address, amountUnits);
      }
    } else if (dstTok.isNative) {
      txResponse = await wallet.sendTransaction({
        to: record.recipient_address,
        value: amountUnits,
      });
    } else {
      const erc20Abi = ['function transfer(address to, uint256 value) external returns (bool)'];
      const tokenContract = new ethers.Contract(dstTok.address, erc20Abi, wallet);
      txResponse = await tokenContract.transfer(record.recipient_address, amountUnits);
    }

    const updated = {
      ...record,
      dest_tx_hash: txResponse.hash,
      status: 'completed',
      error_message: null,
      updated_at: new Date().toISOString(),
    };
    await saveBridgeRecord(updated);
    return updated;
  } catch (err) {
    const updated = {
      ...record,
      status: 'verified_awaiting_release',
      error_message: `Auto-relayer note: ${err.message}`,
      updated_at: new Date().toISOString(),
    };
    await saveBridgeRecord(updated);
    return updated;
  }
}

async function saveBridgeRecord(rec) {
  memoryBridgeTransfers.set(rec.bridge_id, rec);
  if (!pool) return rec;
  try {
    await ensureDatabaseInitialized();
    const res = await pool.query(
      `INSERT INTO bridge_transfers (
         bridge_id, source_chain, source_chain_id, dest_chain, dest_chain_id,
         sender_address, recipient_address, source_token_symbol, source_token_address,
         dest_token_symbol, dest_token_address, amount_in, fee_amount, amount_out,
         source_tx_hash, dest_tx_hash, vault_address, status, confirmations, error_message
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
       ON CONFLICT (bridge_id) DO UPDATE SET
         dest_tx_hash = COALESCE(EXCLUDED.dest_tx_hash, bridge_transfers.dest_tx_hash),
         status = EXCLUDED.status,
         confirmations = EXCLUDED.confirmations,
         error_message = EXCLUDED.error_message,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        rec.bridge_id,
        rec.source_chain,
        rec.source_chain_id,
        rec.dest_chain,
        rec.dest_chain_id,
        rec.sender_address,
        rec.recipient_address,
        rec.source_token_symbol,
        rec.source_token_address || null,
        rec.dest_token_symbol,
        rec.dest_token_address || null,
        rec.amount_in,
        rec.fee_amount,
        rec.amount_out,
        rec.source_tx_hash,
        rec.dest_tx_hash || null,
        rec.vault_address,
        rec.status,
        rec.confirmations || 0,
        rec.error_message || null,
      ]
    );
    return res.rows[0];
  } catch (err) {
    console.warn('[Bridge DB save warning]', err.message);
    return rec;
  }
}

app.get('/api/bridge/quote', async (req, res) => {
  try {
    const quote = await computeBridgeQuote({
      sourceChain: String(req.query.sourceChain || 'bsc_mainnet').trim(),
      destChain: String(req.query.destChain || 'himex').trim(),
      sourceSymbol: String(req.query.sourceSymbol || 'USDT').trim(),
      destSymbol: String(req.query.destSymbol || 'HMX').trim(),
      amountIn: req.query.amount || '1',
      sender: String(req.query.sender || '').trim(),
    });
    res.json(quote);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/bridge/transfers', async (req, res) => {
  const sender = String(req.query.sender || '').trim();
  if (pool) {
    try {
      await ensureDatabaseInitialized();
      let sql = 'SELECT * FROM bridge_transfers';
      const params = [];
      if (isValidAddress(sender)) {
        params.push(sender.toLowerCase());
        sql += ' WHERE LOWER(sender_address) = $1 OR LOWER(recipient_address) = $1';
      }
      sql += ' ORDER BY created_at DESC LIMIT 50';
      const result = await pool.query(sql, params);
      return res.json({
        autoRelayerEnabled: Boolean(BRIDGE_RELAYER_PRIVATE_KEY && ethers),
        transfers: result.rows,
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
  let rows = [...memoryBridgeTransfers.values()];
  if (isValidAddress(sender)) {
    const sLower = sender.toLowerCase();
    rows = rows.filter(
      (r) => r.sender_address.toLowerCase() === sLower || r.recipient_address.toLowerCase() === sLower
    );
  }
  rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json({
    autoRelayerEnabled: Boolean(BRIDGE_RELAYER_PRIVATE_KEY && ethers),
    transfers: rows.slice(0, 50),
  });
});

app.post('/api/bridge/submit', async (req, res) => {
  const {
    sourceChain,
    destChain,
    senderAddress,
    recipientAddress,
    sourceSymbol,
    destSymbol,
    amountIn,
    sourceTxHash,
  } = req.body || {};

  if (!isValidAddress(senderAddress) || !isValidAddress(recipientAddress || senderAddress) || !isValidTxHash(sourceTxHash)) {
    return res.status(400).json({ error: 'Invalid sender, recipient, or sourceTxHash format.' });
  }

  try {
    const quote = await computeBridgeQuote({
      sourceChain,
      destChain,
      sourceSymbol,
      destSymbol,
      amountIn,
      sender: senderAddress,
    });

    const srcTok = resolveBridgeToken(sourceChain, sourceSymbol);
    const verification = await verifySourceChainTx(
      sourceChain,
      sourceTxHash.trim(),
      quote.vaultAddress,
      senderAddress.trim(),
      srcTok
    );

    const bridgeId = `br_${crypto.createHash('sha256').update(`${sourceChain}:${sourceTxHash.trim().toLowerCase()}`).digest('hex').slice(0, 24)}`;
    let record = {
      bridge_id: bridgeId,
      source_chain: sourceChain,
      source_chain_id: quote.sourceChainId,
      dest_chain: destChain,
      dest_chain_id: quote.destChainId,
      sender_address: senderAddress.trim(),
      recipient_address: (recipientAddress || senderAddress).trim(),
      source_token_symbol: quote.sourceSymbol,
      source_token_address: quote.sourceTokenAddress,
      dest_token_symbol: quote.destSymbol,
      dest_token_address: quote.destTokenAddress,
      amount_in: quote.amountIn,
      fee_amount: quote.feeAmount,
      amount_out: quote.amountOut,
      source_tx_hash: sourceTxHash.trim(),
      dest_tx_hash: null,
      vault_address: quote.vaultAddress,
      status: verification.status,
      confirmations: verification.confirmations,
      error_message: verification.error,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    record = await saveBridgeRecord(record);
    if (verification.confirmed) {
      record = await tryAutoRelayTransfer(record);
    }

    res.status(201).json({ success: true, transfer: record });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/bridge/refresh/:bridgeId', async (req, res) => {
  const bridgeId = String(req.params.bridgeId || '').trim();
  try {
    let rec = memoryBridgeTransfers.get(bridgeId) || null;
    if (!rec && pool) {
      await ensureDatabaseInitialized();
      const q = await pool.query('SELECT * FROM bridge_transfers WHERE bridge_id = $1', [bridgeId]);
      rec = q.rows[0] || null;
    }
    if (!rec) return res.status(404).json({ error: 'Bridge transfer not found.' });
    if (rec.status === 'completed') return res.json({ success: true, transfer: rec });

    const srcTok = resolveBridgeToken(rec.source_chain, rec.source_token_symbol);
    const verification = await verifySourceChainTx(
      rec.source_chain,
      rec.source_tx_hash,
      rec.vault_address,
      rec.sender_address,
      srcTok
    );
    rec = await saveBridgeRecord({
      ...rec,
      status: verification.status,
      confirmations: verification.confirmations,
      error_message: verification.error,
    });
    if (verification.confirmed) {
      rec = await tryAutoRelayTransfer(rec);
    }
    res.json({ success: true, transfer: rec });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/bridge/mark-released', async (req, res) => {
  const { bridgeId, ownerWallet, destTxHash } = req.body || {};
  if (!isOwnerWallet(ownerWallet)) {
    return res.status(403).json({ error: 'Only the Official Owner Wallet can authorize manual bridge release.' });
  }
  if (!bridgeId || !isValidTxHash(destTxHash)) {
    return res.status(400).json({ error: 'Valid bridgeId and destination txHash are required.' });
  }

  try {
    let rec = memoryBridgeTransfers.get(bridgeId) || null;
    if (!rec && pool) {
      await ensureDatabaseInitialized();
      const q = await pool.query('SELECT * FROM bridge_transfers WHERE bridge_id = $1', [bridgeId]);
      rec = q.rows[0] || null;
    }
    if (!rec) return res.status(404).json({ error: 'Bridge transfer not found.' });

    const destMeta = BRIDGE_CHAINS[normalizeBridgeChainKey(rec.dest_chain)];
    const receipt = await callRpc(destMeta.rpcKey, 'eth_getTransactionReceipt', [destTxHash.trim()]).catch(() => null);
    if (receipt && receipt.status === '0x0') {
      return res.status(400).json({ error: 'Destination transaction reverted on-chain.' });
    }

    const updated = await saveBridgeRecord({
      ...rec,
      dest_tx_hash: destTxHash.trim(),
      status: 'completed',
      error_message: null,
    });
    res.json({ success: true, transfer: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function initDatabase() {
  if (!pool) return;
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    console.log('[DB] Layerbase PostgreSQL schema initialized.');
  }

  // Seed or migrate core verified tokens to official HIMEX Swap contract addresses
  const oldUsdt = '0x55d398326f99059fF775485246999027B3197955';
  const oldTata = '0x7A7A59a9DeCe06b86f1e58a2E49c7D59A1b7A7A5';

  await pool.query(
    `INSERT INTO tokens (address, name, symbol, decimals, price_usd, volume_24h, liquidity_usd, is_verified)
     VALUES
       ('0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', 'BNB', 'BNB', 18, 624.50, 1845000, 6840000, TRUE),
       ($1, 'Tether USD', 'USDT', 18, 1.00, 3250000, 8450000, TRUE),
       ($2, 'HIMEX Swap Token', 'HMX', 18, 1.45, 890000, 2450000, TRUE)
     ON CONFLICT (address) DO UPDATE SET name = EXCLUDED.name, symbol = EXCLUDED.symbol`,
    [OFFICIAL_USDT_TOKEN_ADDRESS, OFFICIAL_HMX_TOKEN_ADDRESS]
  );

  await pool.query(
    `UPDATE liquidity_pools SET token0_address = $1 WHERE LOWER(token0_address) = LOWER($2)`,
    [OFFICIAL_USDT_TOKEN_ADDRESS, oldUsdt]
  );
  await pool.query(
    `UPDATE liquidity_pools SET token1_address = $1 WHERE LOWER(token1_address) = LOWER($2)`,
    [OFFICIAL_USDT_TOKEN_ADDRESS, oldUsdt]
  );
  await pool.query(
    `UPDATE liquidity_pools SET token0_address = $1 WHERE LOWER(token0_address) = LOWER($2)`,
    [OFFICIAL_HMX_TOKEN_ADDRESS, oldTata]
  );
  await pool.query(
    `UPDATE liquidity_pools SET token1_address = $1 WHERE LOWER(token1_address) = LOWER($2)`,
    [OFFICIAL_HMX_TOKEN_ADDRESS, oldTata]
  );
  await pool.query(
    `DELETE FROM tokens WHERE LOWER(address) IN (LOWER($1), LOWER($2))`,
    [oldUsdt, oldTata]
  ).catch(() => {});

  // Register the official HIMEX Smart Chain HMX/USDT pool only when configured
  if (TATASWAP_POOL_ADDRESS) {
    await pool.query(
      `INSERT INTO liquidity_pools (id, token0_address, token1_address, fee_tier, pool_address, reserve0, reserve1, tvl_usd, volume_24h)
       VALUES ('HMX-USDT', $1, $2, 3000, $3, 100000, 145000, 290000, 485000)
       ON CONFLICT (id) DO NOTHING`,
      [OFFICIAL_USDT_TOKEN_ADDRESS, OFFICIAL_HMX_TOKEN_ADDRESS, TATASWAP_POOL_ADDRESS]
    ).catch(() => {});
  }
  console.log('[DB] Core verified tokens synced.');
}

async function ensureDatabaseInitialized() {
  if (!pool || dbInitialized) return;
  if (!dbInitPromise) {
    dbInitPromise = initDatabase()
      .then(() => {
        dbInitialized = true;
      })
      .catch((err) => {
        dbInitPromise = null;
        console.error('[DB] Schema initialization warning:', err.message);
        throw err;
      });
  }
  return dbInitPromise;
}

app.listen(PORT, async () => {
  console.log(`HIMEX Swap Backend API running on port ${PORT}`);
  console.log(`Official Fee Receiver: ${OFFICIAL_FEE_RECEIVER}`);
  await ensureDatabaseInitialized().catch(() => {});
});
