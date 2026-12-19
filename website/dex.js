const NETWORKS = {
  himex: {
    name: "HIMEX Smart Chain",
    chainId: 810161,
    chainIdHex: "0xc5cb1",
    symbol: "HMX",
    rpc: "https://rpchimex.duckdns.org/rpc",
    explorer: "https://explorerhimex.duckdns.org",
    infoUrl: "https://himex.duckdns.org",
    explorerApi: "https://explorerhimex.duckdns.org/api/v1",
    logoUrl: "https://gateway.pinata.cloud/ipfs/bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy",
    logoIpfsUri: "ipfs://bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy",
    isEvm: true
  },
  eth_mainnet: {
    name: "Ethereum Mainnet",
    chainId: 1,
    chainIdHex: "0x1",
    symbol: "ETH",
    rpc: "https://ethereum-rpc.publicnode.com",
    explorer: "https://etherscan.io",
    isEvm: true
  },
  bsc_mainnet: {
    name: "BNB Smart Chain",
    chainId: 56,
    chainIdHex: "0x38",
    symbol: "BNB",
    rpc: "https://bsc-dataseed.bnbchain.org",
    explorer: "https://bscscan.com",
    isEvm: true
  },
  polygon_mainnet: {
    name: "Polygon Mainnet",
    chainId: 137,
    chainIdHex: "0x89",
    symbol: "POL",
    rpc: "https://polygon-bor-rpc.publicnode.com",
    explorer: "https://polygonscan.com",
    isEvm: true
  },
  core_mainnet: {
    name: "Core Blockchain",
    chainId: 1116,
    chainIdHex: "0x45c",
    symbol: "CORE",
    rpc: "https://rpc.coredao.org",
    explorer: "https://scan.coredao.org",
    isEvm: true
  }
};

const RPC_FALLBACKS = {
  himex: ["https://rpchimex.duckdns.org/rpc"],
  eth_mainnet: ["https://ethereum-rpc.publicnode.com", "https://eth.llamarpc.com"],
  bsc_mainnet: ["https://bsc-dataseed.bnbchain.org", "https://bsc-dataseed1.binance.org", "https://bsc-rpc.publicnode.com"],
  polygon_mainnet: ["https://polygon-bor-rpc.publicnode.com", "https://polygon-rpc.com"],
  core_mainnet: ["https://rpc.coredao.org", "https://rpc-core.icecreamswap.com"]
};

const OFFICIAL_FEE_RECEIVER = "0xe51a6adc58e6dd37f43875414c15b02d10647738";
const OFFICIAL_OWNER_WALLET = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556";
const OFFICIAL_FACTORY_ADDRESS = "0xe27A51b2aA55B8B0b594e858AF15fD2eb651B69c";
const OFFICIAL_POOL_ADDRESS = "";
const OFFICIAL_ROUTER_ADDRESS = "0x3DE773d8D03930d865303586C4DC922bF35B7456";
const OFFICIAL_WHMX_ADDRESS = "0xf3E14630FD3E2D710091518ebDca57173e054984";
const OFFICIAL_LISTING_FEE_ADDRESS = "0x5CEAFf85a5Ec7dDEA76fF63470db6b45Cb475Bf9";
const OFFICIAL_FEE_MANAGER_ADDRESS = "0x90b54dA138FF24acDB6BB2622174576FCe5054C1";
const OFFICIAL_BRIDGE_VAULT_HIMEX = "0x1745C4791C3cDe6a4573CDAb4f96DB0395fcB1Cf";
const OFFICIAL_HMX_TOKEN_ADDRESS = "0x511351296219cdE1CF143eEc5f5800B0bA193BCE";
const OFFICIAL_USDT_TOKEN_ADDRESS = "0x4F17341560736050a036384c1D929026f44D5209";
const KNOWN_HIMEX_FACTORY_FALLBACKS = [
  OFFICIAL_FACTORY_ADDRESS
];
const KNOWN_HIMEX_POOL_FALLBACKS = OFFICIAL_POOL_ADDRESS ? [OFFICIAL_POOL_ADDRESS] : [];
const PRICES = { NATIVE_HMX: 1.45, WHMX: 1.45, HMX: 1.45, ETH: 3210.0, BNB: 624.5, POL: 0.55, CORE: 1.25, USDT: 1.0, CAKE: 2.45, BTCB: 91450.0 };
const CHANGES_24H = { NATIVE_HMX: 4.2, WHMX: 4.2, HMX: 4.2, ETH: 0.0, BNB: 0.0, POL: 0.0, CORE: 0.0, USDT: 0.0, CAKE: 0.0, BTCB: 0.0 };

let whmxAddressCache = (localStorage.getItem("tataswap_whmx_addr") || localStorage.getItem("tataswap_wtata_addr") || "").trim() || OFFICIAL_WHMX_ADDRESS;

let TOKENS = [
  { symbol: "NATIVE_HMX", label: "HMX (Native Coin)", name: "HMX Native Gas Coin", address: "NATIVE", decimals: 18, price: 1.45, change24h: 4.2, balance: 0, verified: true, isNative: true },
  { symbol: "WHMX", label: "WHMX (Wrapped)", name: "Wrapped HMX (1:1)", address: whmxAddressCache, decimals: 18, price: 1.45, change24h: 4.2, balance: 0, verified: true, isWrappedNative: true },
  { symbol: "HMX", label: "HMX (ERC-20)", name: "HIMEX Coin", address: OFFICIAL_HMX_TOKEN_ADDRESS, decimals: 18, price: 1.45, change24h: 4.2, balance: 0, verified: true },
  { symbol: "ETH", name: "Ethereum", address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", decimals: 18, price: 3210.0, change24h: 0.0, balance: 0, verified: true },
  { symbol: "BNB", name: "BNB", address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", decimals: 18, price: 624.5, change24h: 0.0, balance: 0, verified: true },
  { symbol: "POL", name: "Polygon", address: "0x0000000000000000000000000000000000001010", decimals: 18, price: 0.55, change24h: 0.0, balance: 0, verified: true },
  { symbol: "CORE", name: "Core DAO", address: "0x40375C92d9FAf44d2f9db9Bd9ba41a3317a2404f", decimals: 18, price: 1.25, change24h: 0.0, balance: 0, verified: true },
  { symbol: "USDT", name: "Tether USD", address: OFFICIAL_USDT_TOKEN_ADDRESS, decimals: 18, price: 1.0, change24h: 0.0, balance: 0, verified: true },
  { symbol: "CAKE", name: "PancakeSwap Token", address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", decimals: 18, price: 2.45, change24h: 0.0, balance: 0, verified: true },
  { symbol: "BTCB", name: "Binance-Peg Bitcoin", address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", decimals: 18, price: 91450.0, change24h: 0.0, balance: 0, verified: true }
];

function getTokenDisplayLabel(sym) {
  if (sym === "NATIVE_HMX") return "HMX (Native Coin)";
  if (sym === "WHMX") return "WHMX (Wrapped)";
  if (sym === "HMX") return "HMX (ERC-20)";
  return sym;
}

function getTokenShortSymbol(sym) {
  if (sym === "NATIVE_HMX") return "HMX";
  return sym;
}

function getPairTokenShortSymbol(sym, counterpartSym) {
  if (sym === "NATIVE_HMX") {
    return counterpartSym === "HMX" ? "WHMX" : "HMX";
  }
  return getTokenShortSymbol(sym);
}

function syncWhmxTokenAddress(addr) {
  const clean = (addr || "").trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(clean)) return;
  whmxAddressCache = clean;
  try {
    localStorage.setItem("tataswap_whmx_addr", clean);
    localStorage.setItem("tataswap_wtata_addr", clean);
  } catch {}
  const wTok = TOKENS.find(t => t.symbol === "WHMX");
  if (wTok) wTok.address = clean;
}

const tokenContractCodeCache = new Map();

async function hasContractCodeCached(addr) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(addr || "")) return false;
  const key = `${activeNetKey}:${addr.toLowerCase()}`;
  if (tokenContractCodeCache.has(key)) return tokenContractCodeCache.get(key);
  try {
    const code = await rpcRequest("eth_getCode", [addr, "latest"]);
    const ok = Boolean(code && code !== "0x" && code.length > 2);
    tokenContractCodeCache.set(key, ok);
    return ok;
  } catch {
    return false;
  }
}

function loadCustomTokensFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem("himex_custom_tokens") || "[]");
    if (!Array.isArray(raw)) return;
    for (const item of raw) {
      const addr = String(item?.address || "").trim();
      const sym = String(item?.symbol || "").trim().toUpperCase();
      if (!/^0x[a-fA-F0-9]{40}$/.test(addr) || !sym || sym === "NATIVE_HMX" || sym === "WHMX") continue;
      const existingByAddr = TOKENS.find(t => String(t.address || "").toLowerCase() === addr.toLowerCase());
      if (existingByAddr) continue;
      const existingBySym = TOKENS.find(t => t.symbol.toUpperCase() === sym);
      if (existingBySym) {
        existingBySym.address = addr;
        existingBySym.name = item.name || existingBySym.name;
        existingBySym.decimals = Number(item.decimals) || 18;
      } else {
        TOKENS.push({
          symbol: sym,
          name: item.name || sym,
          address: addr,
          decimals: Number(item.decimals) || 18,
          price: Number(item.price) || 1.0,
          change24h: 0,
          balance: 0,
          verified: false,
          isCustom: true
        });
        PRICES[sym] = PRICES[sym] ?? (Number(item.price) || 1.0);
      }
    }
  } catch {}
}

function saveCustomTokenToStorage(tok) {
  try {
    const raw = JSON.parse(localStorage.getItem("himex_custom_tokens") || "[]");
    const list = Array.isArray(raw) ? raw : [];
    const filtered = list.filter(x => String(x?.address || "").toLowerCase() !== tok.address.toLowerCase());
    filtered.push({
      symbol: tok.symbol,
      name: tok.name,
      address: tok.address,
      decimals: tok.decimals || 18,
      price: tok.price || 1.0
    });
    localStorage.setItem("himex_custom_tokens", JSON.stringify(filtered));
  } catch {}
}

loadCustomTokensFromStorage();

const LIVE_DEX_URL = "https://himexswap.onrender.com/dex.html";
let activeNetKey = "himex";
let walletAddress = localStorage.getItem("tataswap_wallet") || null;
let walletMode = localStorage.getItem("tataswap_wallet_mode") || "none";
let walletProviderLabel = localStorage.getItem("tataswap_wallet_label") || "Web3 Wallet";
let nativeBalanceVal = 0;
const WALLET_INACTIVITY_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;
let lastWalletActivityMs = Number(localStorage.getItem("tataswap_wallet_last_active") || 0);
let discoveredProviders = [];
let activeProvider = null;
const DEFAULT_WC_PROJECT_ID = "58ad26007a1212b3406b582c93228d50";
const _storedWcId = (localStorage.getItem("tataswap_wc_project_id") || "").trim();
let wcProjectIdCache = _storedWcId.length >= 16 ? _storedWcId : DEFAULT_WC_PROJECT_ID;
if (_storedWcId !== wcProjectIdCache) {
  try { localStorage.setItem("tataswap_wc_project_id", wcProjectIdCache); } catch {}
}
const HIMEX_DEPLOY_VERSION = "2026-12-19-restart-v3";
if (localStorage.getItem("himex_deploy_version") !== HIMEX_DEPLOY_VERSION) {
  try {
    localStorage.setItem("tataswap_factory_addr", OFFICIAL_FACTORY_ADDRESS);
    localStorage.setItem("tataswap_pool_addr", OFFICIAL_POOL_ADDRESS);
    localStorage.setItem("tataswap_router_addr", OFFICIAL_ROUTER_ADDRESS);
    localStorage.setItem("tataswap_whmx_addr", OFFICIAL_WHMX_ADDRESS);
    localStorage.setItem("tataswap_wtata_addr", OFFICIAL_WHMX_ADDRESS);
    localStorage.setItem("tataswap_listing_addr", OFFICIAL_LISTING_FEE_ADDRESS);
    localStorage.setItem("tataswap_feemanager_addr", OFFICIAL_FEE_MANAGER_ADDRESS);
    localStorage.setItem("tataswap_bridge_vault_addr", OFFICIAL_BRIDGE_VAULT_HIMEX);
    localStorage.setItem("himex_deploy_version", HIMEX_DEPLOY_VERSION);
  } catch {}
}
const _rawStoredFactory = (localStorage.getItem("tataswap_factory_addr") || "").trim();
const _isStaleFactory =
  _rawStoredFactory.toLowerCase() === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2eb" ||
  _rawStoredFactory.toLowerCase() === "0x4c63018cfad35142a42a857ee79ed9151ded019a" ||
  _rawStoredFactory.toLowerCase() === OFFICIAL_WHMX_ADDRESS.toLowerCase();
let factoryAddressCache = (!_rawStoredFactory || _isStaleFactory) ? OFFICIAL_FACTORY_ADDRESS : _rawStoredFactory;
if (_isStaleFactory || !_rawStoredFactory) {
  try { localStorage.setItem("tataswap_factory_addr", factoryAddressCache); } catch {}
}
const _rawStoredPool = (localStorage.getItem("tataswap_pool_addr") || "").trim();
const _isLegacyPool =
  _rawStoredPool.toLowerCase() === "0xc1b48aa32ba8e5fe1754aafc871475dfe358cba5" ||
  _rawStoredPool.toLowerCase() === "0xf0aefa9407a0181390653d99f4a7b9d489884028" ||
  _rawStoredPool.toLowerCase() === OFFICIAL_HMX_TOKEN_ADDRESS.toLowerCase();
let poolAddressCache = (!_rawStoredPool || _isLegacyPool) ? OFFICIAL_POOL_ADDRESS : _rawStoredPool;
if (_isLegacyPool) {
  try { localStorage.setItem("tataswap_pool_addr", poolAddressCache); } catch {}
}
const _rawStoredRouter = (localStorage.getItem("tataswap_router_addr") || "").trim();
const _isStaleRouter =
  _rawStoredRouter.toLowerCase() === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2ee" ||
  _rawStoredRouter.toLowerCase() === "0x5a6d48dea74a24c2673db1a03d5a14524990b056" ||
  _rawStoredRouter.toLowerCase() === "0x17dc53c8808f11e2705a4b73179168f87ed718d2" ||
  _rawStoredRouter.toLowerCase() === OFFICIAL_FACTORY_ADDRESS.toLowerCase() ||
  _rawStoredRouter.toLowerCase() === "0xc5b708faf468ecfb7de380f4ae5db112065ffb7a" ||
  _rawStoredRouter.toLowerCase() === OFFICIAL_WHMX_ADDRESS.toLowerCase() ||
  _rawStoredRouter.toLowerCase() === "0x6f04da57c7ec4de6627e754c3379e484399505d2";
let routerAddressCache = (!_rawStoredRouter || _isStaleRouter) ? OFFICIAL_ROUTER_ADDRESS : _rawStoredRouter;
if (_isStaleRouter || !_rawStoredRouter) {
  try { localStorage.setItem("tataswap_router_addr", routerAddressCache); } catch {}
}

let feeManagerAddressCache = (localStorage.getItem("tataswap_feemanager_addr") || "").trim() || OFFICIAL_FEE_MANAGER_ADDRESS;
let bridgeVaultAddressCache = (localStorage.getItem("tataswap_bridge_vault_addr") || "").trim() || OFFICIAL_BRIDGE_VAULT_HIMEX;

const ADMIN_FEE_STORAGE_KEY = "himex_admin_fee_overrides";
function loadAdminFeeOverrides() {
  try {
    const raw = JSON.parse(localStorage.getItem(ADMIN_FEE_STORAGE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return {
        listingFeeUsdt: Number.isFinite(Number(raw.listingFeeUsdt)) && Number(raw.listingFeeUsdt) >= 0 ? Number(raw.listingFeeUsdt) : 5.0,
        swapFeePct: Number.isFinite(Number(raw.swapFeePct)) && Number(raw.swapFeePct) >= 0 && Number(raw.swapFeePct) <= 1 ? Number(raw.swapFeePct) : 0.25,
        bridgeFeePct: Number.isFinite(Number(raw.bridgeFeePct)) && Number(raw.bridgeFeePct) >= 0 && Number(raw.bridgeFeePct) <= 5 ? Number(raw.bridgeFeePct) : 0.10,
        bridgeFeeCustomized: Boolean(raw.bridgeFeeCustomized),
        feeReceiver: (() => {
          const cached = String(raw.feeReceiver || "").trim();
          if (!/^0x[a-fA-F0-9]{40}$/.test(cached)) return OFFICIAL_FEE_RECEIVER;
          if (cached.toLowerCase() === OFFICIAL_OWNER_WALLET.toLowerCase()) return OFFICIAL_FEE_RECEIVER;
          return cached;
        })()
      };
    }
  } catch {}
  return {
    listingFeeUsdt: 5.0,
    swapFeePct: 0.25,
    bridgeFeePct: 0.10,
    bridgeFeeCustomized: false,
    feeReceiver: OFFICIAL_FEE_RECEIVER
  };
}
let adminFeeState = loadAdminFeeOverrides();
function persistAdminFeeOverrides() {
  try { localStorage.setItem(ADMIN_FEE_STORAGE_KEY, JSON.stringify(adminFeeState)); } catch {}
}
function getEffectiveListingFeeUsdt() {
  return Number.isFinite(adminFeeState.listingFeeUsdt) && adminFeeState.listingFeeUsdt >= 0 ? adminFeeState.listingFeeUsdt : 5.0;
}
function getEffectiveSwapFeePct() {
  return Number.isFinite(adminFeeState.swapFeePct) && adminFeeState.swapFeePct >= 0 && adminFeeState.swapFeePct <= 1 ? adminFeeState.swapFeePct : 0.25;
}
function getEffectiveBridgeFeeBps() {
  if (adminFeeState.bridgeFeeCustomized) {
    return Math.max(0, Math.min(500, Math.round((adminFeeState.bridgeFeePct || 0) * 100)));
  }
  return Number.isFinite(Number(bridgeConfigCache?.feeBps)) ? Number(bridgeConfigCache.feeBps) : Math.round((adminFeeState.bridgeFeePct || 0.10) * 100);
}
function getEffectiveFeeReceiver() {
  return /^0x[a-fA-F0-9]{40}$/.test(adminFeeState.feeReceiver || "") ? adminFeeState.feeReceiver : OFFICIAL_FEE_RECEIVER;
}

// HIMEX Swap ConnectWalletModal + EIP-6963 state
let forceWalletPicker = false;
let expandedWalletId = null;
let wcSetupExpanded = false;
let wcAllWalletsOpen = false;
let wcQrMode = false;
let wcExplorerWallets = [];
let wcExplorerTotal = 400;
let wcExplorerSearchQuery = "";
let wcExplorerLoading = false;
let wcExplorerSearchTimer = null;
let pendingExplorerWallet = null;
let wcPairingUri = "";
let wcActiveProviderInstance = null;
let wcConnecting = false;
let autoConnectAttempted = false;
let qrLibPromise = null;
const qrDataUrlCache = new Map();

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function registerEip6963Provider(detail) {
  if (!detail?.provider) return;
  const rdns = detail.info?.rdns || detail.info?.name || ("provider_" + discoveredProviders.length);
  if (!discoveredProviders.some(d => (d.info?.rdns || d.info?.name) === rdns)) {
    discoveredProviders.push(detail);
  }
}

window.addEventListener("eip6963:announceProvider", (event) => {
  registerEip6963Provider(event?.detail);
  const modal = document.getElementById("walletModal");
  if (modal && !modal.classList.contains("hidden")) {
    refreshWalletModalUi();
  }
  if (!autoConnectAttempted) {
    runAutoConnectFromUrl();
  }
});
window.dispatchEvent(new Event("eip6963:requestProvider"));

function identifyProviderName(p) {
  if (!p) return "Browser Wallet";
  if (p.isMetaMask && !p.isTrust && !p.isTrustWallet && !p.isBraveWallet && !p.isRabby) return "MetaMask";
  if (p.isTrust || p.isTrustWallet) return "Trust Wallet";
  if (p.isCoinbaseWallet || p.isCoinbaseBrowser) return "Coinbase Wallet";
  if (p.isBinance) return "Binance Wallet";
  if (p.isOkxWallet || p.isOKExWallet) return "OKX Wallet";
  if (p.isBitKeep) return "Bitget Wallet";
  if (p.isPhantom) return "Phantom";
  if (p.isRabby) return "Rabby Wallet";
  if (p.isRainbow) return "Rainbow";
  if (p.isSafePal) return "SafePal";
  return "Browser Wallet";
}

function getAllDetectedWallets() {
  const wallets = [];
  const seen = new Set();
  const pushWallet = (id, name, provider, icon = "") => {
    if (!provider || typeof provider.request !== "function" || seen.has(provider)) return;
    seen.add(provider);
    wallets.push({ id, name, provider, icon });
  };

  for (const d of discoveredProviders) {
    const label = d.info?.name || identifyProviderName(d.provider);
    const id = (d.info?.rdns || label).toLowerCase();
    pushWallet(id, label, d.provider, d.info?.icon || "");
  }

  if (Array.isArray(window.ethereum?.providers)) {
    for (const p of window.ethereum.providers) {
      const name = identifyProviderName(p);
      pushWallet(name.toLowerCase(), name, p);
    }
  }

  if (window.trustwallet) pushWallet("trust", "Trust Wallet", window.trustwallet);
  if (window.coinbaseWalletExtension) pushWallet("coinbase", "Coinbase Wallet", window.coinbaseWalletExtension);
  if (window.binancew3w?.ethereum) pushWallet("binance", "Binance Wallet", window.binancew3w.ethereum);
  if (window.BinanceChain) pushWallet("binance-chain", "Binance Wallet", window.BinanceChain);
  if (window.okxwallet) pushWallet("okx", "OKX Wallet", window.okxwallet);
  if (window.phantom?.ethereum) pushWallet("phantom", "Phantom", window.phantom.ethereum);
  if (window.bitkeep?.ethereum) pushWallet("bitget", "Bitget Wallet", window.bitkeep.ethereum);
  if (window.bitgetWallet) pushWallet("bitget-wallet", "Bitget Wallet", window.bitgetWallet);
  if (window.rabby) pushWallet("rabby", "Rabby Wallet", window.rabby);
  if (window.rainbow) pushWallet("rainbow", "Rainbow", window.rainbow);

  if (window.ethereum) {
    const p = window.ethereum;
    const name = identifyProviderName(p);
    pushWallet(name.toLowerCase(), name, p);
  }
  return wallets;
}

function findProviderForWallet(type) {
  const list = getAllDetectedWallets();
  const t = type.toLowerCase();
  if (t === "trust") {
    return list.find(w => w.id.includes("trust") || w.name.toLowerCase().includes("trust") || w.provider?.isTrust || w.provider?.isTrustWallet)?.provider || null;
  }
  if (t === "metamask") {
    return list.find(w => w.id.includes("metamask") || (w.provider?.isMetaMask && !w.provider?.isTrust && !w.provider?.isTrustWallet && !w.provider?.isBraveWallet && !w.provider?.isRabby))?.provider || null;
  }
  if (t === "coinbase") {
    return list.find(w => w.id.includes("coinbase") || w.name.toLowerCase().includes("coinbase") || w.provider?.isCoinbaseWallet)?.provider || window.coinbaseWalletExtension || null;
  }
  if (t === "binance") {
    return list.find(w => w.id.includes("binance") || w.name.toLowerCase().includes("binance") || w.provider?.isBinance)?.provider || window.binancew3w?.ethereum || window.BinanceChain || null;
  }
  if (t === "okx") {
    return list.find(w => w.id.includes("okx") || w.name.toLowerCase().includes("okx") || w.provider?.isOkxWallet || w.provider?.isOKExWallet)?.provider || window.okxwallet || null;
  }
  if (t === "bitget") {
    return list.find(w => w.id.includes("bitget") || w.id.includes("bitkeep") || w.provider?.isBitKeep)?.provider || window.bitkeep?.ethereum || window.bitgetWallet || null;
  }
  if (t === "phantom") {
    return list.find(w => w.id.includes("phantom") || w.name.toLowerCase().includes("phantom") || w.provider?.isPhantom)?.provider || window.phantom?.ethereum || null;
  }
  if (t === "safepal") {
    return list.find(w => w.id.includes("safepal") || w.name.toLowerCase().includes("safepal") || w.provider?.isSafePal)?.provider || null;
  }
  if (t === "rainbow") {
    return list.find(w => w.id.includes("rainbow") || w.name.toLowerCase().includes("rainbow") || w.provider?.isRainbow)?.provider || window.rainbow || null;
  }
  return null;
}

function getEvmProvider() {
  if (activeProvider) return activeProvider;
  const detected = getAllDetectedWallets();
  if (detected.length > 0) return detected[0].provider;
  return null;
}

function isOwnerWalletConnected() {
  return Boolean(walletAddress && walletAddress.toLowerCase() === OFFICIAL_OWNER_WALLET.toLowerCase());
}

function updateWalletHeaderUi() {
  const txt = document.getElementById("walletText");
  const portAddr = document.getElementById("portAddr");
  if (walletAddress) {
    const shortAddr = walletAddress.length > 12
      ? walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4)
      : walletAddress;
    if (txt) txt.innerText = shortAddr;
    if (portAddr) portAddr.innerText = walletAddress;
  } else {
    if (txt) txt.innerText = "Connect Wallet";
    if (portAddr) portAddr.innerText = "Not connected";
  }
  const isOwner = isOwnerWalletConnected();
  const adminNavBtn = document.getElementById("adminNavBtn");
  if (adminNavBtn) {
    adminNavBtn.classList.toggle("hidden", !isOwner);
  }
  renderAdminOwnerAccess();
  if (!isOwner && !document.getElementById("page-admin")?.classList.contains("hidden")) {
    openPage("swap");
  }
  updateListingFeeUi();
  applyEffectiveFeeUi();
  updateCreatePoolActionUi();
  const recEl = document.getElementById("bridgeRecipient");
  if (recEl && walletAddress) recEl.value = walletAddress;
  recalcBridge();
  if (isOwner) {
    renderAdminFeeControls();
    renderAdminBridgeRelayerQueue();
  }
}

function updateListingFeeUi() {
  const isOwner = isOwnerWalletConnected();
  const feeUsdt = getEffectiveListingFeeUsdt();
  const feeStr = feeUsdt.toFixed(2);
  const shortFee = Number.isInteger(feeUsdt) ? String(feeUsdt) : feeStr;
  const receiver = getEffectiveFeeReceiver();

  const feeText = document.getElementById("listFeeAmountText");
  const ownerBadge = document.getElementById("listOwnerBadge");
  const submitBtn = document.getElementById("listSubmitBtn");
  const feeBox = document.getElementById("listFeeBox");
  const receiverEl = document.getElementById("listFeeReceiverText");
  const introEl = document.getElementById("listFeeIntroText");
  const dashFeeEl = document.getElementById("dashListingFee");
  const navBtn = document.getElementById("navListTokenBtn");
  const homeBtn = document.getElementById("homeListTokenBtn");

  if (feeText) {
    feeText.innerText = isOwner ? "0.00 USDT (Free)" : `${feeStr} USDT`;
    feeText.className = isOwner ? "text-emerald-400 font-extrabold" : "text-yellow-400";
  }
  if (receiverEl) receiverEl.innerText = receiver;
  if (introEl) introEl.innerText = `Inspect any BEP-20/ERC-20 contract on-chain and pay the automated ${shortFee} USDT listing fee directly to the DEX owner wallet.`;
  if (dashFeeEl) dashFeeEl.innerText = `${feeStr} USDT`;
  if (navBtn) navBtn.innerText = `List Token (${shortFee}$)`;
  if (homeBtn) homeBtn.innerText = `List Token (${shortFee} USDT)`;
  if (ownerBadge) ownerBadge.classList.toggle("hidden", !isOwner);
  if (feeBox) {
    feeBox.className = isOwner
      ? "p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs space-y-1"
      : "p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-xs space-y-1";
  }
  if (submitBtn) {
    submitBtn.innerText = isOwner ? "2. List Token Free (Owner — 0 Fee)" : `2. Pay ${shortFee} USDT & List Token`;
  }
}

function applyEffectiveFeeUi() {
  const feeUsdt = getEffectiveListingFeeUsdt();
  const swapPct = getEffectiveSwapFeePct();
  const bridgePct = getEffectiveBridgeFeeBps() / 100;
  const receiver = getEffectiveFeeReceiver();
  const lpPct = swapPct * 0.8;
  const protoPct = swapPct * 0.2;

  const homeRec = document.getElementById("homeFeeReceiverText");
  if (homeRec) homeRec.innerText = receiver;
  const anSwap = document.getElementById("analyticsSwapFeeRule");
  if (anSwap) anSwap.innerText = `${lpPct.toFixed(2)}% LP / ${protoPct.toFixed(2)}% Protocol (${swapPct.toFixed(2)}%)`;
  const anList = document.getElementById("analyticsListingFeeRule");
  if (anList) anList.innerText = `${feeUsdt.toFixed(2)} USDT / Listing (Owner Free)`;
  const anRec = document.getElementById("analyticsFeeReceiver");
  if (anRec) anRec.innerText = receiver;

  const brRule = document.getElementById("bridgeFeeRuleLabel");
  if (brRule) brRule.innerText = `Bridge Fee (${bridgePct.toFixed(2)}% / Owner 0%)`;

  const adRec = document.getElementById("adminFeeReceiverDisplay");
  if (adRec) adRec.innerText = receiver;
  const adList = document.getElementById("adminListingFeeDisplay");
  if (adList) adList.innerText = `${feeUsdt.toFixed(2)} USDT`;
  const adSwap = document.getElementById("adminSwapFeeDisplay");
  if (adSwap) adSwap.innerText = `${swapPct.toFixed(2)}%`;
  const adBridge = document.getElementById("adminBridgeFeeDisplay");
  if (adBridge) adBridge.innerText = `${bridgePct.toFixed(2)}%`;

  updateListingFeeUi();
  recalcSwap();
  recalcBridge();
}

function openPage(pageId) {
  if (pageId === "admin" && !isOwnerWalletConnected()) {
    pageId = "swap";
  }
  document.querySelectorAll(".dex-page").forEach(el => el.classList.add("hidden"));
  const target = document.getElementById("page-" + pageId);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".page-btn").forEach(btn => {
    btn.classList.toggle("nav-pill-active", btn.dataset.page === pageId);
  });

  const mobileMappedPage = (pageId === "add-liq" || pageId === "remove-liq") ? "create-pool" : pageId;
  document.querySelectorAll(".mobile-bottom-btn").forEach(btn => {
    const isActive = btn.dataset.mobilePage === mobileMappedPage;
    btn.classList.toggle("nav-pill-active", isActive);
    if (!isActive && btn.dataset.mobilePage !== "listing") {
      btn.classList.add("text-gray-400");
    } else if (isActive) {
      btn.classList.remove("text-gray-400");
    }
  });

  if (pageId === "home") {
    renderAllUserLiquidityLists();
    if (walletAddress) scanOnChainUserLiquidityPositions(false).catch(() => {});
  }
  if (pageId === "swap") {
    recalcSwap();
    loadSwapOhlcChart(false);
    renderAllUserLiquidityLists();
    if (walletAddress) scanOnChainUserLiquidityPositions(false).catch(() => {});
  }
  if (pageId === "bridge") {
    initBridgeUi();
    loadBridgeTransfers();
  }
  if (pageId === "explore") renderTokensTable();
  if (pageId === "listing") updateListingFeeUi();
  if (pageId === "create-pool") {
    renderCreatePoolUi();
    renderOnChainPools();
    scanPublicOnChainPools(false).catch(() => {});
  }
  if (pageId === "add-liq") {
    updateAddLiqBalanceLabels();
    refreshAddLiqSelectedPosition(false);
  }
  if (pageId === "remove-liq") refreshRemoveLiqPoolInfo();
  if (pageId === "portfolio") {
    renderPortfolioHoldings();
    if (walletAddress) {
      scanOnChainUserLiquidityPositions(false).then(() => renderPortfolioHoldings()).catch(() => {});
    }
  }
  if (pageId === "history") renderLocalHistory();
  if (pageId === "analytics") applyEffectiveFeeUi();
  if (pageId === "admin") {
    renderAdminOwnerAccess();
    loadContractConfig();
    renderAdminFeeControls();
    renderAdminBridgeRelayerQueue();
  }
}

async function rpcRequest(method, params = []) {
  const primary = NETWORKS[activeNetKey]?.rpc;
  const candidates = [...new Set([primary, ...(RPC_FALLBACKS[activeNetKey] || [])].filter(Boolean))];
  let lastError = null;
  for (const rpcUrl of candidates) {
    try {
      const res = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params })
      });
      if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error.message || "RPC error");
      return data.result;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error("All RPC endpoints failed");
}

async function refreshBlock() {
  try {
    const hex = await rpcRequest("eth_blockNumber");
    document.getElementById("dashBlock").innerText = "#" + parseInt(hex, 16).toLocaleString();
  } catch {
    document.getElementById("dashBlock").innerText = "Offline";
  }
}

async function syncFromBackend() {
  const apiUrl = localStorage.getItem("tataswap_api_url") || (window.location.protocol.startsWith("http") ? "" : null);
  if (apiUrl === null) return;
  try {
    const [tokensRes, listingsRes, configRes] = await Promise.all([
      fetch(apiUrl + "/api/tokens").catch(() => null),
      fetch(apiUrl + "/api/listings").catch(() => null),
      fetch(apiUrl + "/api/config").catch(() => null)
    ]);
    if (configRes && configRes.ok) {
      const cfg = await configRes.json();
      if (cfg?.walletConnectProjectId && !localStorage.getItem("tataswap_wc_project_id")) {
        wcProjectIdCache = cfg.walletConnectProjectId;
      }
      if (cfg?.factoryAddress) {
        const storedF = (localStorage.getItem("tataswap_factory_addr") || "").trim().toLowerCase();
        if (!storedF || storedF === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2eb" || storedF === "0x4c63018cfad35142a42a857ee79ed9151ded019a" || storedF === OFFICIAL_WHMX_ADDRESS.toLowerCase()) {
          factoryAddressCache = cfg.factoryAddress;
          localStorage.setItem("tataswap_factory_addr", cfg.factoryAddress);
        }
      }
      if (cfg?.poolAddress && !localStorage.getItem("tataswap_pool_addr")) {
        poolAddressCache = cfg.poolAddress;
      }
      if (cfg?.contracts?.router) {
        const storedR = (localStorage.getItem("tataswap_router_addr") || "").trim().toLowerCase();
        if (!storedR || storedR === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2ee" || storedR === "0x5a6d48dea74a24c2673db1a03d5a14524990b056" || storedR === "0x17dc53c8808f11e2705a4b73179168f87ed718d2" || storedR === "0xc5b708faf468ecfb7de380f4ae5db112065ffb7a") {
          routerAddressCache = cfg.contracts.router;
          localStorage.setItem("tataswap_router_addr", cfg.contracts.router);
        }
      }
      const cfgWhmx = cfg?.contracts?.whmx || cfg?.contracts?.wtata;
      if (cfgWhmx && !localStorage.getItem("tataswap_whmx_addr")) {
        syncWhmxTokenAddress(cfgWhmx);
      }
      if (cfg?.contracts?.listingFee && !localStorage.getItem("tataswap_listing_addr")) {
        localStorage.setItem("tataswap_listing_addr", cfg.contracts.listingFee);
      }
      if (cfg?.contracts?.feeManager && !localStorage.getItem("tataswap_feemanager_addr")) {
        feeManagerAddressCache = cfg.contracts.feeManager;
        localStorage.setItem("tataswap_feemanager_addr", cfg.contracts.feeManager);
      }
      if (cfg?.bridge) {
        const vaults = { ...(cfg.bridge.vaults || {}) };
        if (!vaults.himex && vaults.tataservice) vaults.himex = vaults.tataservice;
        if (vaults.himex && !localStorage.getItem("tataswap_bridge_vault_addr")) {
          bridgeVaultAddressCache = vaults.himex;
        }
        bridgeConfigCache = {
          ...cfg.bridge,
          feeBps: adminFeeState.bridgeFeeCustomized ? getEffectiveBridgeFeeBps() : cfg.bridge.feeBps,
          vaults
        };
        updateBridgeRelayerBadge();
        applyEffectiveFeeUi();
      }
    }
    if (tokensRes && tokensRes.ok) {
      const data = await tokensRes.json();
      if (Array.isArray(data.tokens) && data.tokens.length > 0) {
        const bySym = {};
        for (const t of data.tokens) {
          bySym[String(t.symbol || "").toUpperCase()] = t;
        }
        TOKENS = TOKENS.map(t => {
          if (t.isNative || t.isWrappedNative) return t;
          const sym = t.symbol.toUpperCase();
          const row = sym === "HMX" ? (bySym.HMX || bySym.TATA) : bySym[sym];
          if (!row) return t;
          const rawAddr = String(row.address || "").trim();
          const isDeprecatedPlaceholder =
            ((sym === "HMX" || sym === "TATA") && rawAddr.toLowerCase() === "0x7a7a59a9dece06b86f1e58a2e49c7d59a1b7a7a5") ||
            (sym === "USDT" && rawAddr.toLowerCase() === "0x55d398326f99059ff775485246999027b3197955");
          return {
            ...t,
            address: (!rawAddr || isDeprecatedPlaceholder) ? t.address : rawAddr,
            price: PRICES[t.symbol] || parseFloat(row.price_usd) || t.price,
            verified: Boolean(row.is_verified)
          };
        });
        for (const row of data.tokens) {
          const sym = String(row.symbol || "").toUpperCase();
          if (!sym || sym === "NATIVE_HMX" || sym === "WHMX" || sym === "NATIVE_TATA" || sym === "WTATA" || sym === "TATA") continue;
          if (!TOKENS.some(x => x.symbol.toUpperCase() === sym)) {
            const p = parseFloat(row.price_usd) || 1.0;
            const c = parseFloat(row.change_24h) || 0;
            PRICES[sym] = PRICES[sym] ?? p;
            CHANGES_24H[sym] = CHANGES_24H[sym] ?? c;
            TOKENS.push({
              symbol: sym,
              name: row.name || sym,
              address: row.address,
              decimals: row.decimals || 18,
              price: p,
              change24h: c,
              balance: 0,
              verified: Boolean(row.is_verified)
            });
          }
        }
        const countEl = document.getElementById("dashTokensCount");
        if (countEl) countEl.innerText = TOKENS.length;
        populateSwapTokenSelects();
        renderTokensTable();
      }
    }
    if (listingsRes && listingsRes.ok) {
      const lData = await listingsRes.json();
      if (Array.isArray(lData.listings) && lData.listings.length > 0) {
        renderLocalHistory(lData.listings);
      }
    }
  } catch (e) {
    console.warn("Backend sync skipped:", e.message);
  }
}

async function ensureEvmChain(provider, net) {
  if (!provider || !net?.chainIdHex) return;
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: net.chainIdHex }]
    });
  } catch (e) {
    const msg = String(e?.message || "").toLowerCase();
    const needsAdd =
      e?.code === 4902 ||
      e?.code === -32603 ||
      msg.includes("unrecognized chain") ||
      msg.includes("unknown chain") ||
      msg.includes("4902");
    if (needsAdd) {
      const addParams = {
        chainId: net.chainIdHex,
        chainName: net.name,
        nativeCurrency: { name: net.symbol, symbol: net.symbol, decimals: 18 },
        rpcUrls: [net.rpc],
        blockExplorerUrls: [net.explorer]
      };
      if (net.logoUrl) addParams.iconUrls = [net.logoUrl];
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [addParams]
      });
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: net.chainIdHex }]
      }).catch(() => {});
    } else {
      throw e;
    }
  }
}

async function changeNetwork() {
  activeNetKey = document.getElementById("networkSelect").value;
  userLiquidityCache = { key: "", ts: 0, positions: [] };
  poolTokenMetaCache.clear();
  onListAddrInputChange();
  refreshBlock();
  renderOnChainPools();
  renderAllUserLiquidityLists();
  refreshAddLiqSelectedPosition(false);
  refreshRemoveLiqPoolInfo(false);
  if (walletAddress) refreshBalance();
  const net = NETWORKS[activeNetKey];
  const provider = getEvmProvider();
  if (provider) {
    try {
      await ensureEvmChain(provider, net);
    } catch (e) {
      console.warn("Switch network skipped:", e.message);
    }
  }
  const modal = document.getElementById("walletModal");
  if (modal && !modal.classList.contains("hidden")) {
    refreshWalletModalUi();
  }
}

async function switchOrAddActiveNetwork() {
  clearWalletModalError();
  const net = NETWORKS[activeNetKey];
  const provider = getEvmProvider();
  if (!provider) {
    setWalletModalError("Switch/Add Network requires an active extension or WalletConnect session (not Watch-Only address mode).");
    return;
  }
  try {
    await ensureEvmChain(provider, net);
    await refreshBalance();
    refreshWalletModalUi();
  } catch (err) {
    setWalletModalError(err?.message || "Failed to switch or add " + net.name);
  }
}

function detectEnvironmentFlags() {
  const ua = (navigator.userAgent || "").toLowerCase();
  const isMobile = /android|iphone|ipad|ipod|mobile/.test(ua);
  const isIframe = (() => {
    try { return window.self !== window.top; } catch { return true; }
  })();
  const host = (window.location.hostname || "").toLowerCase();
  const isPrivatePreviewHost =
    !window.location.protocol.startsWith("http") ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".run.app") ||
    host.endsWith(".web.app") && isIframe;
  return { isMobile, isIframe, isPrivatePreviewHost };
}

function buildTargetDappUrl(forMobileDeepLink = false) {
  const { isPrivatePreviewHost } = detectEnvironmentFlags();
  const baseUrl = (forMobileDeepLink && isPrivatePreviewHost)
    ? LIVE_DEX_URL
    : (window.location.protocol.startsWith("http") ? window.location.href : LIVE_DEX_URL);
  try {
    const u = new URL(baseUrl);
    u.searchParams.set("autoConnect", "1");
    return u.toString();
  } catch {
    return LIVE_DEX_URL + "?autoConnect=1";
  }
}

const WALLET_CATALOG = [
  {
    id: "metamask",
    name: "MetaMask",
    subtitle: "Browser extension or MetaMask Mobile DApp Browser",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none"><polygon points="4,4 11,9 6,13" fill="#E2761B"/><polygon points="20,4 13,9 18,13" fill="#E2761B"/><polygon points="6,11 18,11 12,20" fill="#F6851B"/></svg>`,
    iconBg: "bg-[#2b1c10] border-[#f6851b]/40",
    installUrl: "https://metamask.io/download/",
    dappLink: (url) => {
      try {
        const parsed = new URL(url);
        return `https://metamask.app.link/dapp/${parsed.host}${parsed.pathname}${parsed.search}`;
      } catch {
        return `https://metamask.app.link/dapp/himexswap.onrender.com/dex.html?autoConnect=1`;
      }
    },
    wcDeepLink: (wcUri) => `https://metamask.app.link/wc?uri=${encodeURIComponent(wcUri)}`
  },
  {
    id: "trust",
    name: "Trust Wallet Mobile & Extension",
    subtitle: "Tap to open in Trust Wallet DApp Browser",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none"><path d="M12 3L19 6V12.5C19 16.5 16 19.6 12 21C8 19.6 5 16.5 5 12.5V6L12 3Z" stroke="#3375BB" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
    iconBg: "bg-[#10203b] border-[#3375bb]/40",
    installUrl: "https://trustwallet.com/browser-extension",
    dappLink: (url) => `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(url)}`,
    wcDeepLink: (wcUri) => `https://link.trustwallet.com/wc?uri=${encodeURIComponent(wcUri)}`
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    subtitle: "Tap to open in Coinbase Wallet App",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none"><circle cx="12" cy="12" r="9.5" fill="#0052FF"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" fill="#FFFFFF"/></svg>`,
    iconBg: "bg-[#0d1e42] border-[#0052ff]/40",
    installUrl: "https://www.coinbase.com/wallet/downloads",
    dappLink: (url) => `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(url)}`,
    wcDeepLink: null
  },
  {
    id: "binance",
    name: "Binance Wallet",
    subtitle: "Browser extension or WalletConnect pairing",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="#F0B90B"><polygon points="12,3 15,6 12,9 9,6"/><polygon points="12,15 15,18 12,21 9,18"/><polygon points="3,12 6,9 9,12 6,15"/><polygon points="15,12 18,9 21,12 18,15"/><polygon points="12,9.5 14.5,12 12,14.5 9.5,12"/></svg>`,
    iconBg: "bg-[#2b230b] border-[#f0b90b]/40",
    installUrl: "https://www.binance.com/en/web3wallet",
    dappLink: (url) => `bnc://app.binance.com/cedefi/browser?url=${encodeURIComponent(url)}`,
    wcDeepLink: (wcUri) => `bnc://app.binance.com/cedefi/wc?uri=${encodeURIComponent(wcUri)}`
  },
  {
    id: "okx",
    name: "OKX Wallet",
    subtitle: "Tap to open in OKX Web3 DApp Browser",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="#FFFFFF"><rect x="4" y="4" width="4.8" height="4.8" rx="1"/><rect x="15.2" y="4" width="4.8" height="4.8" rx="1"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1"/><rect x="4" y="15.2" width="4.8" height="4.8" rx="1"/><rect x="15.2" y="15.2" width="4.8" height="4.8" rx="1"/></svg>`,
    iconBg: "bg-[#181c24] border-gray-600/50",
    installUrl: "https://www.okx.com/web3",
    dappLink: (url) => `okx://wallet/dapp/details?dappUrl=${encodeURIComponent(url)}`,
    wcDeepLink: (wcUri) => `okx://wallet/wc?uri=${encodeURIComponent(wcUri)}`
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    subtitle: "Tap to open in Bitget DApp Browser",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="#00F0FF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6,5 13,12 6,19"/><polyline points="12,7 17,12 12,17"/></svg>`,
    iconBg: "bg-[#0c2a2e] border-[#00f0ff]/40",
    installUrl: "https://web3.bitget.com/",
    dappLink: (url) => `https://bkcode.vip?action=dapp&url=${encodeURIComponent(url)}`,
    wcDeepLink: (wcUri) => `bitkeep://wc?uri=${encodeURIComponent(wcUri)}`
  },
  {
    id: "phantom",
    name: "Phantom",
    subtitle: "Browser extension or Phantom Mobile Browser",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none"><circle cx="12" cy="12" r="8.5" fill="#AB9FF2"/><circle cx="9.6" cy="11" r="1.4" fill="#1F1B3A"/><circle cx="14.4" cy="11" r="1.4" fill="#1F1B3A"/></svg>`,
    iconBg: "bg-[#1f1b3a] border-[#ab9ff2]/40",
    installUrl: "https://phantom.app/download",
    dappLink: (url) => `https://phantom.app/ul/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(window.location.origin || "https://himexswap.onrender.com")}`,
    wcDeepLink: null
  },
  {
    id: "safepal",
    name: "SafePal Wallet",
    subtitle: "Tap to open in SafePal App",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none"><path d="M12 3L19 6.5L17 17L12 20.5L7 17L5 6.5L12 3Z" fill="#6366F1"/><circle cx="12" cy="11.5" r="2.5" fill="#FFFFFF"/></svg>`,
    iconBg: "bg-[#1a1b3b] border-[#6366f1]/40",
    installUrl: "https://www.safepal.com/download",
    dappLink: (url) => `https://link.safepal.io/dapp?url=${encodeURIComponent(url)}`,
    wcDeepLink: null
  },
  {
    id: "rainbow",
    name: "Rainbow Wallet",
    subtitle: "Tap to launch Rainbow Web3 App",
    iconSvg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke-linecap="round"><path d="M4 16A8 8 0 0 1 20 16" stroke="#FF4040" stroke-width="2.4"/><path d="M7 16A5 5 0 0 1 17 16" stroke="#FACC15" stroke-width="2.4"/><path d="M10 16A2 2 0 0 1 14 16" stroke="#38BDF8" stroke-width="2.4"/></svg>`,
    iconBg: "bg-[#101d3d] border-sky-400/30",
    installUrl: "https://rainbow.me/download",
    dappLink: () => "https://rnbwapp.com",
    wcDeepLink: null
  }
];

function getWalletDeepLink(type) {
  const targetUrl = buildTargetDappUrl(true);
  const item = WALLET_CATALOG.find(w => w.id === type);
  return item ? item.dappLink(targetUrl) : targetUrl;
}

function openInNewBrowserTab() {
  window.open(buildTargetDappUrl(false), "_blank", "noopener");
}

function setWalletModalError(msg) {
  const box = document.getElementById("walletModalError");
  const txt = document.getElementById("walletModalErrorText");
  if (txt) txt.innerText = msg || "Wallet connection failed.";
  if (box) box.classList.remove("hidden");
}

function clearWalletModalError() {
  const box = document.getElementById("walletModalError");
  if (box) box.classList.add("hidden");
}

async function generateQrDataUrl(text) {
  if (!text) return "";
  if (qrDataUrlCache.has(text)) return qrDataUrlCache.get(text);
  try {
    if (!qrLibPromise) {
      qrLibPromise = import("https://esm.sh/qrcode@1.5.4").catch(() =>
        import("https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm")
      );
    }
    const mod = await qrLibPromise;
    const qrApi = mod.default || mod;
    const dataUrl = await qrApi.toDataURL(text, {
      width: 220,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" }
    });
    qrDataUrlCache.set(text, dataUrl);
    return dataUrl;
  } catch (e) {
    console.warn("QR generation fallback:", e?.message);
    return "";
  }
}

async function hydrateExpandedWalletQr(walletItem) {
  if (!walletItem) return;
  const img = document.getElementById(`walletQrImg_${walletItem.id}`);
  const caption = document.getElementById(`walletQrCaption_${walletItem.id}`);
  if (!img) return;
  const wcLink = wcPairingUri && walletItem.wcDeepLink ? walletItem.wcDeepLink(wcPairingUri) : "";
  const qrPayload = wcLink || walletItem.dappLink(buildTargetDappUrl(true));
  if (caption) {
    caption.innerText = wcLink
      ? `Scan in ${walletItem.name} to approve WalletConnect session`
      : `Scan to open HIMEX Swap inside ${walletItem.name} browser`;
  }
  const url = await generateQrDataUrl(qrPayload);
  if (url && document.getElementById(`walletQrImg_${walletItem.id}`)) {
    img.src = url;
    img.classList.remove("hidden");
  }
}

async function hydrateWcPanelQr() {
  const qrBox = document.getElementById("wcQrBox");
  const qrImg = document.getElementById("wcQrImage");
  const qrCaption = document.getElementById("wcQrCaption");
  const pairingActions = document.getElementById("wcPairingActions");
  const uriPreview = document.getElementById("wcUriPreview");
  const directOpenLink = document.getElementById("wcDirectOpenLink");
  const quickLinks = document.getElementById("wcQuickDeepLinks");
  if (!qrBox || !qrImg) return;

  const targetPayload = wcPairingUri || buildTargetDappUrl(true);
  const dataUrl = await generateQrDataUrl(targetPayload);
  if (dataUrl) {
    qrImg.src = dataUrl;
    qrBox.classList.remove("hidden");
  }
  if (qrCaption) {
    qrCaption.innerText = wcPairingUri
      ? "Live WalletConnect v2 URI — scan with any Web3 mobile wallet"
      : "Scan to open HIMEX Swap on mobile or click Connect below to generate WalletConnect URI";
  }

  if (pairingActions && uriPreview && quickLinks) {
    if (wcPairingUri) {
      pairingActions.classList.remove("hidden");
      uriPreview.innerText = wcPairingUri;
      if (directOpenLink) {
        directOpenLink.href = wcPairingUri;
        directOpenLink.classList.remove("hidden");
      }
      const wcWallets = WALLET_CATALOG.filter(w => typeof w.wcDeepLink === "function");
      quickLinks.innerHTML = wcWallets.map(w => `
        <a href="${escapeHtml(w.wcDeepLink(wcPairingUri))}" target="_blank" rel="noopener noreferrer"
           class="px-2.5 py-1.5 rounded-lg bg-[#131823] hover:bg-[#1a2234] border border-gray-800 text-[11px] font-bold text-white flex items-center justify-between gap-2">
          <span class="flex items-center gap-1.5 truncate">${w.iconSvg}<span>${escapeHtml(w.name)}</span></span>
          <span class="text-cyan-400">&nearr;</span>
        </a>
      `).join("");
    } else if (wcConnecting) {
      pairingActions.classList.remove("hidden");
      uriPreview.innerText = "Generating live wc:... WalletConnect URL...";
      if (directOpenLink) {
        directOpenLink.href = "#";
        directOpenLink.classList.add("hidden");
      }
      quickLinks.innerHTML = "";
    } else {
      pairingActions.classList.add("hidden");
      if (directOpenLink) {
        directOpenLink.href = "#";
        directOpenLink.classList.add("hidden");
      }
      quickLinks.innerHTML = "";
    }
  }
}

function attachProviderEvents(provider) {
  if (!provider?.on || provider.__tataswapEventsBound) return;
  provider.__tataswapEventsBound = true;
  provider.on("accountsChanged", (accounts) => {
    if (Array.isArray(accounts) && accounts.length > 0) {
      walletAddress = accounts[0];
      localStorage.setItem("tataswap_wallet", walletAddress);
      updateWalletHeaderUi();
      refreshBalance();
      refreshWalletModalUi();
    } else {
      disconnectWallet();
    }
  });
  provider.on("chainChanged", () => {
    refreshBlock();
    if (walletAddress) refreshBalance();
    refreshWalletModalUi();
  });
  provider.on("disconnect", () => {
    disconnectWallet("Wallet session disconnected.");
  });
  provider.on("session_delete", () => {
    disconnectWallet("WalletConnect session ended.");
  });
  provider.on("session_expire", () => {
    disconnectWallet("WalletConnect session expired.");
  });
}

function refreshWalletModalUi() {
  const detected = getAllDetectedWallets();
  const { isMobile, isIframe } = detectEnvironmentFlags();
  const net = NETWORKS[activeNetKey];

  const showConnected = Boolean(walletAddress) && !forceWalletPicker;
  const modalTitle = document.getElementById("walletModalTitle");
  if (modalTitle) {
    modalTitle.innerText = showConnected ? "Connected Wallet" : (walletAddress ? "Switch Wallet" : "Connect a wallet");
  }

  const connBox = document.getElementById("walletConnectedBox");
  const selView = document.getElementById("walletSelectionView");
  const allWalletsView = document.getElementById("wcAllWalletsView");
  const modalHeader = document.getElementById("walletModalTitle")?.closest("div.flex.justify-between");
  const backRow = document.getElementById("backToConnectedRow");
  const connAddr = document.getElementById("walletConnectedAddr");
  const connLabel = document.getElementById("walletConnectedLabel");
  const connBadge = document.getElementById("walletConnectedChainBadge");
  const modalBal = document.getElementById("walletModalBalance");

  const showAllWallets = !showConnected && wcAllWalletsOpen;
  if (modalHeader) modalHeader.classList.toggle("hidden", showAllWallets);
  if (connBox) connBox.classList.toggle("hidden", !showConnected);
  if (selView) selView.classList.toggle("hidden", showConnected || showAllWallets);
  if (allWalletsView) allWalletsView.classList.toggle("hidden", !showAllWallets);
  if (backRow) backRow.classList.toggle("hidden", !(walletAddress && forceWalletPicker));

  if (showConnected && walletAddress) {
    if (connAddr) connAddr.innerText = walletAddress;
    if (connLabel) connLabel.innerText = `Connected (${walletProviderLabel})`;
    if (connBadge) connBadge.innerText = `Chain ID ${net.chainId} Active`;
    if (modalBal) modalBal.innerText = `${nativeBalanceVal.toFixed(4)} ${net.symbol}`;
  }

  const noticeBox = document.getElementById("walletEnvNotice");
  const noticeHead = document.getElementById("walletEnvNoticeHeading");
  const noticeTxt = document.getElementById("walletEnvNoticeText");
  const noticeActions = document.getElementById("walletEnvActions");
  if (noticeBox) {
    if (isIframe) {
      noticeBox.classList.remove("hidden");
      if (noticeActions) noticeActions.classList.remove("hidden");
      if (noticeHead) noticeHead.innerText = "Embedded preview blocked extensions?";
      if (noticeTxt) noticeTxt.innerText = "Browser extensions (MetaMask, Trust Wallet) are blocked inside embedded preview iframes. Open in a new tab or pair any mobile wallet via QR / WalletConnect below.";
    } else if (detected.length === 0) {
      noticeBox.classList.remove("hidden");
      if (noticeActions) noticeActions.classList.add("hidden");
      if (noticeHead) noticeHead.innerText = "Using Mobile Chrome / Safari? Tap your wallet below";
      if (noticeTxt) {
        noticeTxt.innerText = "Standard mobile browsers do not inject MetaMask automatically. Tap your wallet below to open HIMEX Swap inside its Mobile DApp Browser and auto-connect.";
      }
    } else {
      noticeBox.classList.add("hidden");
    }
  }

  const detBox = document.getElementById("detectedWalletsBox");
  const detHeader = document.getElementById("detectedWalletsHeader");
  const detList = document.getElementById("detectedWalletsList");
  if (detBox && detList) {
    if (detected.length > 0) {
      detBox.classList.remove("hidden");
      if (detHeader) detHeader.innerText = `Detected Browser Wallets (${detected.length})`;
      detList.innerHTML = detected.map((w, idx) => {
        const iconHtml = w.icon
          ? `<img src="${escapeHtml(w.icon)}" alt="" class="w-5 h-5 rounded-md object-contain shrink-0" />`
          : `<span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0"></span>`;
        return `
          <button onclick="connectDetectedIndex(${idx})" class="w-full p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-between text-left">
            <div class="flex items-center gap-2.5 min-w-0">
              ${iconHtml}
              <span class="text-xs font-extrabold text-white truncate">${escapeHtml(w.name)}</span>
            </div>
            <span class="text-[11px] font-bold text-emerald-300 shrink-0 ml-2">Connect &rarr;</span>
          </button>
        `;
      }).join("");
    } else {
      detBox.classList.add("hidden");
      detList.innerHTML = "";
    }
  }

  const wcPanel = document.getElementById("wcSetupPanel");
  const wcGridWrap = document.getElementById("wcExplorerGridWrap");
  const wcQrToggleBtn = document.getElementById("wcQrModeToggleBtn");
  const wcAllTitle = document.getElementById("wcAllWalletsTitle");
  const wcAllCount = document.getElementById("wcAllWalletsCount");
  const wcExplorerStatus = document.getElementById("wcExplorerStatus");
  const copyFooterBtn = document.getElementById("copyWcUriFooterBtn");
  const wcBadge = document.getElementById("wcActionBadge");
  const subWc = document.getElementById("subWc");

  if (wcPanel) wcPanel.classList.toggle("hidden", !wcQrMode);
  if (wcGridWrap) wcGridWrap.classList.toggle("hidden", wcQrMode);
  if (wcQrToggleBtn) {
    wcQrToggleBtn.className = wcQrMode
      ? "w-10 h-9 rounded-xl bg-sky-500 text-white border border-sky-400 flex items-center justify-center shrink-0"
      : "w-10 h-9 rounded-xl bg-[#132d4a] hover:bg-[#1b4068] border border-sky-400/50 text-sky-400 flex items-center justify-center shrink-0";
  }
  if (wcAllTitle) wcAllTitle.innerText = wcQrMode ? "WalletConnect QR" : "All Wallets";
  if (wcAllCount) {
    wcAllCount.classList.toggle("hidden", wcQrMode);
    wcAllCount.innerText = `${wcExplorerTotal}+`;
  }
  if (wcExplorerStatus) {
    wcExplorerStatus.innerText = wcPairingUri
      ? "WC v2 Live — tap any wallet to connect"
      : (wcConnecting ? "Generating live wc: link..." : "Tap any wallet or QR icon");
  }
  if (copyFooterBtn) copyFooterBtn.classList.toggle("hidden", !wcPairingUri);
  if (wcBadge) wcBadge.innerText = wcConnecting ? "Pairing..." : "Connect";
  if (subWc && !wcConnecting) {
    subWc.innerText = wcPairingUri ? "All Web3 wallets (400+) & QR active" : "All Web3 wallets (400+) & scannable QR code";
  }
  const wcInput = document.getElementById("wcProjectIdInput");
  if (wcInput && wcProjectIdCache && !wcInput.value) wcInput.value = wcProjectIdCache;

  if (showAllWallets) {
    if (wcQrMode) {
      hydrateWcPanelQr();
    } else {
      renderWcExplorerGrid();
    }
  }

  renderWalletCatalogList();
}

function renderWalletCatalogList() {
  const container = document.getElementById("walletCatalogList");
  if (!container) return;
  const { isMobile, isIframe } = detectEnvironmentFlags();
  const targetUrl = buildTargetDappUrl(true);

  container.innerHTML = WALLET_CATALOG.map((w) => {
    const injected = findProviderForWallet(w.id);
    const hasUniversalDirect = !isIframe && isMobile && w.id !== "binance";
    const isExpanded = expandedWalletId === w.id;
    const dappUrl = w.dappLink(targetUrl);
    const wcPairUrl = wcPairingUri && w.wcDeepLink ? w.wcDeepLink(wcPairingUri) : "";

    let rightControl = "";
    if (injected || w.id === "binance") {
      rightControl = `<span class="text-xs font-bold text-emerald-400 shrink-0 ml-2">${isExpanded && !injected ? "Hide" : "Connect"}</span>`;
    } else if (hasUniversalDirect) {
      rightControl = `<span class="text-xs font-bold text-emerald-400 shrink-0 ml-2 flex items-center gap-1">Open App <i class="fas fa-external-link-alt text-[10px]"></i></span>`;
    } else {
      rightControl = `<span class="text-xs font-bold text-emerald-400 shrink-0 ml-2 flex items-center gap-1">${isExpanded ? "Hide" : `Open App <i class="fas fa-external-link-alt text-[10px]"></i>`}</span>`;
    }

    const subtitle = injected
      ? `${w.name} Extension detected • Click to connect`
      : w.subtitle;

    const headerHtml = hasUniversalDirect && !injected
      ? `<a href="${escapeHtml(dappUrl)}" target="_blank" rel="noopener noreferrer"
            class="w-full p-3 hover:bg-[#151c2c] transition flex items-center justify-between text-left block">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-xl ${w.iconBg} border flex items-center justify-center shrink-0">${w.iconSvg}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-white truncate">${escapeHtml(w.name)}</div>
                <div class="text-[11px] text-gray-400 truncate">${escapeHtml(subtitle)}</div>
              </div>
            </div>
            ${rightControl}
          </a>`
      : `<button onclick="handleWalletCatalogClick('${w.id}')"
            class="w-full p-3 hover:bg-[#151c2c] transition flex items-center justify-between text-left">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-xl ${w.iconBg} border flex items-center justify-center shrink-0">${w.iconSvg}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-white truncate">${escapeHtml(w.name)}</div>
                <div class="text-[11px] text-gray-400 truncate">${escapeHtml(subtitle)}</div>
              </div>
            </div>
            ${rightControl}
          </button>`;

    const expandedHtml = isExpanded ? `
      <div class="border-t border-gray-800 bg-[#090c12] p-3 space-y-2.5">
        <div class="flex flex-col items-center gap-1.5 bg-white rounded-xl p-2.5">
          <img id="walletQrImg_${w.id}" alt="${escapeHtml(w.name)} QR" class="w-36 h-36 object-contain hidden" />
          <div id="walletQrCaption_${w.id}" class="text-[10px] font-bold text-slate-700 text-center">Loading QR...</div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <a href="${escapeHtml(dappUrl)}" target="_blank" rel="noopener noreferrer"
             class="py-2 px-2.5 rounded-lg bg-[#131823] hover:bg-[#1a2234] border border-gray-700 text-[11px] font-bold text-white text-center">
            Open App &nearr;
          </a>
          <a href="${escapeHtml(w.installUrl)}" target="_blank" rel="noopener noreferrer"
             class="py-2 px-2.5 rounded-lg bg-[#131823] hover:bg-[#1a2234] border border-gray-700 text-[11px] font-bold text-gray-200 text-center">
            Install Extension &nearr;
          </a>
        </div>
        <div class="flex gap-2">
          <button onclick="pairViaWalletConnectForWallet('${w.id}')"
             class="flex-1 py-2 px-3 rounded-lg bg-sky-500 text-black text-[11px] font-extrabold">
            ${wcConnecting ? "Generating WC URI..." : "Pair via WalletConnect"}
          </button>
          ${wcPairUrl ? `
            <a href="${escapeHtml(wcPairUrl)}" target="_blank" rel="noopener noreferrer"
               class="py-2 px-3 rounded-lg bg-emerald-500 text-black text-[11px] font-extrabold">
              Pair in ${escapeHtml(w.name)}
            </a>
          ` : ""}
        </div>
        ${wcPairingUri ? `
          <div class="flex items-center justify-between gap-2 bg-[#131823] rounded-lg px-2.5 py-1.5 border border-gray-800">
            <span class="text-[10px] font-mono text-cyan-300 truncate select-all">${escapeHtml(wcPairingUri)}</span>
            <button onclick="copyWcPairingUri()" class="text-[10px] font-bold text-cyan-400 shrink-0">Copy WC</button>
          </div>
        ` : ""}
      </div>
    ` : "";

    return `
      <div class="rounded-xl bg-[#0d111a] border ${isExpanded ? "border-cyan-500/60" : "border-gray-800"} overflow-hidden">
        ${headerHtml}
        ${expandedHtml}
      </div>
    `;
  }).join("");

  if (expandedWalletId) {
    const activeItem = WALLET_CATALOG.find(w => w.id === expandedWalletId);
    if (activeItem) hydrateExpandedWalletQr(activeItem);
  }
}

async function handleWalletCatalogClick(walletId) {
  clearWalletModalError();
  const provider = findProviderForWallet(walletId);
  if (provider) {
    const item = WALLET_CATALOG.find(w => w.id === walletId);
    try {
      await finalizeProviderConnect(provider, item?.name || "Web3 Wallet", "injected");
    } catch (err) {
      setWalletModalError((item?.name || "Wallet") + " error: " + (err?.message || "Connection rejected."));
    }
    return;
  }

  expandedWalletId = expandedWalletId === walletId ? null : walletId;
  refreshWalletModalUi();

  if (expandedWalletId === "binance" && wcProjectIdCache && !wcPairingUri && !wcConnecting) {
    pairViaWalletConnectForWallet("binance");
  }
}

async function pairViaWalletConnectForWallet(walletId) {
  expandedWalletId = walletId;
  await startWalletConnectPairing(false);
}

function getCuratedWcExplorerFallback(projectId) {
  const logo = (imgId) => `https://explorer-api.walletconnect.com/v3/logo/md/${imgId}?projectId=${encodeURIComponent(projectId)}`;
  return [
    { id: "metamask", name: "MetaMask", imageUrl: logo("eebe4a7f-7166-402f-92e0-1f64ca2aa800"), native: "metamask://", universal: "https://metamask.app.link", homepage: "https://metamask.io" },
    { id: "trust", name: "Trust Wallet", imageUrl: logo("7677b54f-3486-46e2-4e37-bf8747814f00"), native: "trust://", universal: "https://link.trustwallet.com", homepage: "https://trustwallet.com" },
    { id: "binance", name: "Binance Wallet", imageUrl: logo("ebac7b39-688c-41e3-7912-a4fefba74600"), native: "bnc://app.binance.com/cedefi", universal: "https://app.binance.com/cedefi", homepage: "https://www.binance.com/en/web3wallet" },
    { id: "safepal", name: "SafePal", imageUrl: logo("252753e7-b783-4e03-7f77-d39864530900"), native: "safepalwallet://", universal: "https://link.safepal.io", homepage: "https://www.safepal.com" },
    { id: "tokenpocket", name: "TokenPocket", imageUrl: logo("f323633c-b271-489a-1760-4f7a64f06f00"), native: "tpoutside://", universal: "", homepage: "https://www.tokenpocket.pro" },
    { id: "okx", name: "OKX Wallet", imageUrl: logo("45f2f08e-fc0c-4d62-3e63-404e72170500"), native: "okx://wallet", universal: "https://www.okx.com/download", homepage: "https://www.okx.com/web3" },
    { id: "bitget", name: "Bitget Wallet", imageUrl: logo("2f604e05-97ea-40d9-4313-fc8c9c210e00"), native: "bitkeep://", universal: "https://bkcode.vip", homepage: "https://web3.bitget.com" },
    { id: "coinbase", name: "Coinbase Wallet", imageUrl: logo("a5ebc364-8f91-4200-fcc6-be81310a0000"), native: "cbwallet://", universal: "https://go.cb-w.com", homepage: "https://www.coinbase.com/wallet" },
    { id: "uniswap", name: "Uniswap Wallet", imageUrl: logo("9f7e1c2f-3b87-4b65-c2e6-8d4776ef3b00"), native: "uniswap://", universal: "https://uniswap.org/app", homepage: "https://wallet.uniswap.org" },
    { id: "rainbow", name: "Rainbow", imageUrl: logo("7a33d2f1-31c5-4c0b-9f91-8a49c9646d00"), native: "rainbow://", universal: "https://rnbwapp.com", homepage: "https://rainbow.me" },
    { id: "phantom", name: "Phantom", imageUrl: logo("c38443bb-b3c1-4697-e569-408de3fcc100"), native: "phantom://", universal: "https://phantom.app/ul", homepage: "https://phantom.app" },
    { id: "ledger", name: "Ledger Live", imageUrl: logo("3c2f7465-8d5c-4c3c-ae7c-911dc4627300"), native: "ledgerlive://", universal: "", homepage: "https://www.ledger.com/ledger-live" },
    { id: "zerion", name: "Zerion", imageUrl: logo("f216b73e-0b7a-4989-4240-6282a9a26e00"), native: "zerion://", universal: "https://link.zerion.io", homepage: "https://zerion.io" },
    { id: "1inch", name: "1inch Wallet", imageUrl: logo("e6a0efad-b802-46c3-c2d5-9f97e29a8c00"), native: "oneinch://", universal: "https://wallet.1inch.io", homepage: "https://1inch.io/wallet" },
    { id: "exodus", name: "Exodus", imageUrl: logo("4c16cad4-cac9-4643-6726-c696efaf5200"), native: "exodus://", universal: "https://exodus.com/m", homepage: "https://www.exodus.com" },
    { id: "rabby", name: "Rabby Wallet", imageUrl: logo("255e6ba2-8dfd-43ad-e88e-57cbb98f6800"), native: "rabby://", universal: "", homepage: "https://rabby.io" },
    { id: "cryptocom", name: "Crypto.com", imageUrl: logo("7c5ff577-a68d-49c5-02cd-3d83637b0b00"), native: "dfw://", universal: "https://wallet.crypto.com", homepage: "https://crypto.com/onchain" },
    { id: "bybit", name: "Bybit Wallet", imageUrl: logo("17e18b16-7e44-4b23-8955-08bb1c549a00"), native: "bybitapp://", universal: "", homepage: "https://www.bybit.com/web3" },
    { id: "ironwallet", name: "IronWallet", imageUrl: logo("2f20b01e-26e9-4fd2-46c9-80a8d7e82200"), native: "ironwallet://", universal: "", homepage: "https://ironwallet.io" },
    { id: "fireblocks", name: "Fireblocks", imageUrl: logo("7e1514ba-932d-415d-1bdb-bccb6c2d3000"), native: "fireblocks-wc://", universal: "", homepage: "https://www.fireblocks.com" },
    { id: "imtoken", name: "imToken", imageUrl: logo("c0bc09d0-9482-47c3-2f93-4e2c2f13b300"), native: "imtokenv2://", universal: "", homepage: "https://token.im" },
    { id: "argent", name: "Argent", imageUrl: logo("c1ef48c3-76d3-411f-a76f-b23494647700"), native: "argent://", universal: "https://argent.link", homepage: "https://www.argent.xyz" },
    { id: "coin98", name: "Coin98", imageUrl: logo("dee547be-936a-4c92-9e3f-7a2350a62e00"), native: "coin98://", universal: "https://coin98.com", homepage: "https://wallet.coin98.com" },
    { id: "tangem", name: "Tangem", imageUrl: logo("bf8911b6-0529-4a1b-94d0-6b4e93db1000"), native: "tangem://", universal: "https://app.tangem.com", homepage: "https://tangem.com" }
  ];
}

async function fetchWcExplorerWallets(search = "") {
  const projectId = (wcProjectIdCache || DEFAULT_WC_PROJECT_ID).trim();
  wcExplorerLoading = true;
  renderWcExplorerGrid();
  try {
    const q = search.trim() ? `&search=${encodeURIComponent(search.trim())}` : "";
    const url = `https://explorer-api.walletconnect.com/v3/wallets?projectId=${encodeURIComponent(projectId)}&entries=80&page=1${q}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const total = Number(data?.total || data?.count || 0);
      if (total > 0 && !search.trim()) wcExplorerTotal = total;
      const listings = data?.listings ? Object.values(data.listings) : [];
      wcExplorerWallets = listings
        .filter((item) => item && item.name)
        .map((item) => ({
          id: item.id,
          name: item.name,
          imageUrl: item.image_url?.md || (item.image_id ? `https://explorer-api.walletconnect.com/v3/logo/md/${item.image_id}?projectId=${encodeURIComponent(projectId)}` : ""),
          native: item.mobile?.native || "",
          universal: item.mobile?.universal || "",
          homepage: item.homepage || ""
        }));
    }
  } catch (e) {
    console.warn("WalletConnect explorer fallback:", e?.message);
  } finally {
    wcExplorerLoading = false;
    const countEl = document.getElementById("wcAllWalletsCount");
    if (countEl) countEl.innerText = `${wcExplorerTotal}+`;
    renderWcExplorerGrid();
  }
}

function getDisplayedWcExplorerWallets() {
  const projectId = (wcProjectIdCache || DEFAULT_WC_PROJECT_ID).trim();
  const q = wcExplorerSearchQuery.trim().toLowerCase();
  const fallback = getCuratedWcExplorerFallback(projectId);
  const map = new Map();
  for (const w of fallback) {
    if (!q || w.name.toLowerCase().includes(q)) {
      map.set(w.name.toLowerCase(), w);
    }
  }
  for (const w of wcExplorerWallets) {
    const k = w.name.toLowerCase();
    if (!map.has(k) && (!q || k.includes(q))) {
      map.set(k, w);
    }
  }
  return Array.from(map.values());
}

function renderWcExplorerGrid() {
  const grid = document.getElementById("wcExplorerGrid");
  if (!grid) return;
  const wallets = getDisplayedWcExplorerWallets();
  if (wallets.length === 0 && !wcExplorerLoading) {
    grid.innerHTML = `<div class="col-span-3 text-center py-8 text-xs text-gray-400">No wallets found. <button onclick="toggleWcQrMode(true)" class="text-sky-400 font-bold underline ml-1">Use QR Code</button></div>`;
    return;
  }
  grid.innerHTML = wallets.map((w, idx) => {
    const initials = escapeHtml(w.name.slice(0, 2).toUpperCase());
    const safeName = escapeHtml(w.name);
    const imgTag = w.imageUrl
      ? `<img src="${escapeHtml(w.imageUrl)}" alt="${safeName}" class="w-11 h-11 rounded-xl object-cover bg-[#131823]" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/35 text-sky-300 font-extrabold text-xs items-center justify-center hidden">${initials}</span>`
      : `<span class="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/35 text-sky-300 font-extrabold text-xs flex items-center justify-center">${initials}</span>`;
    const isPending = pendingExplorerWallet && pendingExplorerWallet.id === w.id;
    return `
      <button onclick="openWcExplorerWallet(${idx})" class="p-2 rounded-2xl bg-[#131823] hover:bg-[#1a2234] border ${isPending ? "border-sky-400" : "border-gray-800"} flex flex-col items-center justify-between gap-1.5 transition">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden">${imgTag}</div>
        <div class="w-full flex items-center justify-center gap-1">
          <span class="text-[10px] font-semibold text-white truncate">${safeName}</span>
          <span class="w-2.5 h-2.5 rounded-full bg-[#1f2937] border border-sky-400/60 flex items-center justify-center shrink-0 text-[6px] text-sky-400">w</span>
        </div>
      </button>
    `;
  }).join("");
}

function buildWcExplorerDeepLink(wallet, wcUri) {
  const encoded = encodeURIComponent(wcUri);
  const base = (wallet.universal || wallet.native || "").trim();
  if (base) {
    if (base.endsWith("://") || base.endsWith("/")) return `${base}wc?uri=${encoded}`;
    if (base.includes("?")) return `${base}&uri=${encoded}`;
    return `${base}/wc?uri=${encoded}`;
  }
  return wcUri;
}

function openWcExplorerWallet(index) {
  clearWalletModalError();
  const wallets = getDisplayedWcExplorerWallets();
  const wallet = wallets[index];
  if (!wallet) return;

  const injected = findProviderForWallet(wallet.name.toLowerCase());
  if (injected) {
    finalizeProviderConnect(injected, wallet.name, "injected").catch((err) => {
      setWalletModalError(wallet.name + ": " + (err?.message || "Connection rejected."));
    });
    return;
  }

  if (wcPairingUri) {
    const targetUrl = buildWcExplorerDeepLink(wallet, wcPairingUri);
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  } else {
    pendingExplorerWallet = wallet;
    renderWcExplorerGrid();
    if (!wcConnecting) {
      startWalletConnectPairing(false);
    }
  }
}

function handleWcExplorerSearch(val) {
  wcExplorerSearchQuery = val || "";
  if (wcQrMode && wcExplorerSearchQuery.trim()) {
    wcQrMode = false;
    refreshWalletModalUi();
  } else {
    renderWcExplorerGrid();
  }
  if (wcExplorerSearchTimer) clearTimeout(wcExplorerSearchTimer);
  wcExplorerSearchTimer = setTimeout(() => {
    fetchWcExplorerWallets(wcExplorerSearchQuery);
  }, 260);
}

function toggleWcQrMode(forceVal = null) {
  wcQrMode = typeof forceVal === "boolean" ? forceVal : !wcQrMode;
  wcSetupExpanded = wcQrMode;
  refreshWalletModalUi();
  if (!wcPairingUri && !wcConnecting) {
    startWalletConnectPairing(false);
  }
}

function closeWcAllWalletsView() {
  wcAllWalletsOpen = false;
  wcQrMode = false;
  wcSetupExpanded = false;
  pendingExplorerWallet = null;
  refreshWalletModalUi();
}

function handleWalletConnectCardClick() {
  clearWalletModalError();
  wcAllWalletsOpen = true;
  wcQrMode = false;
  wcSetupExpanded = false;
  refreshWalletModalUi();
  fetchWcExplorerWallets(wcExplorerSearchQuery);
  if (wcProjectIdCache && !wcPairingUri && !wcConnecting) {
    startWalletConnectPairing(false);
  }
}

function connectWeb3Wallet() {
  clearWalletModalError();
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  forceWalletPicker = false;
  wcAllWalletsOpen = false;
  wcQrMode = false;
  refreshWalletModalUi();
  const modal = document.getElementById("walletModal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
  setTimeout(() => {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    refreshWalletModalUi();
  }, 350);
  setTimeout(() => {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    refreshWalletModalUi();
  }, 1200);
}

function openWalletModal() {
  connectWeb3Wallet();
}

function closeWalletModal() {
  forceWalletPicker = false;
  wcAllWalletsOpen = false;
  wcQrMode = false;
  pendingExplorerWallet = null;
  const modal = document.getElementById("walletModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

function switchWalletInModal() {
  forceWalletPicker = true;
  wcAllWalletsOpen = false;
  refreshWalletModalUi();
}

function backToConnectedSummary() {
  forceWalletPicker = false;
  wcAllWalletsOpen = false;
  refreshWalletModalUi();
}

async function copyConnectedAddress() {
  if (!walletAddress) return;
  try {
    await navigator.clipboard.writeText(walletAddress);
    const lbl = document.getElementById("copyAddrLabel");
    if (lbl) {
      lbl.innerText = "Copied!";
      setTimeout(() => { lbl.innerText = "Copy"; }, 1800);
    }
  } catch {}
}

async function copyWcPairingUri() {
  if (!wcPairingUri) return;
  try {
    await navigator.clipboard.writeText(wcPairingUri);
    const btn = document.getElementById("copyWcUriBtn");
    if (btn) {
      btn.innerText = "Copied!";
      setTimeout(() => { btn.innerText = "Copy WC URL"; }, 1800);
    }
  } catch {}
}

async function finalizeProviderConnect(provider, label, mode = "injected") {
  const accounts = await provider.request({ method: "eth_requestAccounts" });
  if (!accounts || !accounts.length) throw new Error("No wallet account returned.");
  activeProvider = provider;
  attachProviderEvents(provider);
  walletAddress = accounts[0];
  walletMode = mode;
  walletProviderLabel = label;
  forceWalletPicker = false;
  expandedWalletId = null;
  wcSetupExpanded = false;
  wcPairingUri = "";
  localStorage.setItem("tataswap_wallet", walletAddress);
  localStorage.setItem("tataswap_wallet_mode", walletMode);
  localStorage.setItem("tataswap_wallet_label", walletProviderLabel);
  touchWalletActivity();
  updateWalletHeaderUi();
  closeWalletModal();
  await refreshBalance();
}

async function connectDetectedIndex(idx) {
  clearWalletModalError();
  const detected = getAllDetectedWallets();
  const item = detected[idx];
  if (!item) return;
  try {
    await finalizeProviderConnect(item.provider, item.name, "injected");
  } catch (err) {
    setWalletModalError(item.name + " connection error: " + (err?.message || "Rejected."));
  }
}

async function connectWalletByType(type) {
  return handleWalletCatalogClick(type);
}

async function startWalletConnectPairing(forceNew = false) {
  clearWalletModalError();
  const projectId = (wcProjectIdCache || localStorage.getItem("tataswap_wc_project_id") || DEFAULT_WC_PROJECT_ID).trim();
  if (!projectId) {
    wcSetupExpanded = true;
    refreshWalletModalUi();
    setWalletModalError("Enter a Reown / WalletConnect Project ID to generate a QR pairing URI.");
    return;
  }
  if (wcConnecting && !forceNew) return;
  wcConnecting = true;
  const statusEl = document.getElementById("wcStatusText");
  if (statusEl) statusEl.innerText = "Creating WalletConnect v2 pairing URI...";
  refreshWalletModalUi();

  try {
    if (forceNew && wcActiveProviderInstance?.disconnect) {
      try { await wcActiveProviderInstance.disconnect(); } catch {}
      wcActiveProviderInstance = null;
      wcPairingUri = "";
    }
    const { EthereumProvider } = await import("https://esm.sh/@walletconnect/ethereum-provider@2.26.1").catch(() =>
      import("https://cdn.jsdelivr.net/npm/@walletconnect/ethereum-provider@2.26.1/+esm")
    );
    const rpcMap = {};
    for (const net of Object.values(NETWORKS)) {
      rpcMap[net.chainId] = net.rpc;
    }
    const activeNet = NETWORKS[activeNetKey];
    const wcPrimaryChain = activeNet.chainId === 810161 ? 56 : activeNet.chainId;
    const wcProvider = await EthereumProvider.init({
      projectId,
      chains: [wcPrimaryChain],
      optionalChains: [810161, 1, 56, 137, 1116],
      rpcMap,
      optionalMethods: [
        "eth_sendTransaction",
        "personal_sign",
        "eth_signTypedData_v4",
        "wallet_switchEthereumChain",
        "wallet_addEthereumChain"
      ],
      showQrModal: false,
      metadata: {
        name: "HIMEX Swap DEX",
        description: "Multi-Chain Non-Custodial EVM DEX on HIMEX Smart Chain",
        url: window.location.origin,
        icons: ["https://gateway.pinata.cloud/ipfs/bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy"]
      }
    });
    wcActiveProviderInstance = wcProvider;

    wcProvider.on("display_uri", (uri) => {
      wcPairingUri = uri || "";
      wcConnecting = false;
      if (statusEl) statusEl.innerText = "Scan QR or tap a wallet below to approve";
      if (pendingExplorerWallet && wcPairingUri) {
        const target = pendingExplorerWallet;
        pendingExplorerWallet = null;
        window.open(buildWcExplorerDeepLink(target, wcPairingUri), "_blank", "noopener,noreferrer");
      }
      refreshWalletModalUi();
    });

    const connectPromise = wcProvider.connect();
    await connectPromise;
    wcConnecting = false;
    await finalizeProviderConnect(wcProvider, "WalletConnect v2", "walletconnect");
  } catch (err) {
    wcConnecting = false;
    const msg = err?.message || "WalletConnect session cancelled or timed out.";
    if (statusEl) statusEl.innerText = "WalletConnect ready";
    setWalletModalError("WalletConnect: " + msg);
    refreshWalletModalUi();
  }
}

async function connectWalletConnect() {
  wcSetupExpanded = true;
  await startWalletConnectPairing(false);
}

function saveWcProjectIdOnly() {
  clearWalletModalError();
  const raw = (document.getElementById("wcProjectIdInput")?.value || "").trim();
  if (!raw || raw.length < 16) {
    return setWalletModalError("Enter a valid Reown / WalletConnect Project ID (from cloud.reown.com).");
  }
  wcProjectIdCache = raw;
  localStorage.setItem("tataswap_wc_project_id", raw);
  const statusEl = document.getElementById("wcStatusText");
  if (statusEl) statusEl.innerText = "Project ID saved (" + raw.slice(0, 6) + "...)";
}

async function saveAndLaunchWalletConnect() {
  clearWalletModalError();
  const raw = (document.getElementById("wcProjectIdInput")?.value || wcProjectIdCache || DEFAULT_WC_PROJECT_ID).trim();
  if (!raw || raw.length < 16) {
    return setWalletModalError("Enter a valid Reown / WalletConnect Project ID (from cloud.reown.com).");
  }
  wcProjectIdCache = raw;
  localStorage.setItem("tataswap_wc_project_id", raw);
  await startWalletConnectPairing(true);
}

async function runAutoConnectFromUrl() {
  try {
    const url = new URL(window.location.href);
    const shouldAuto = url.searchParams.get("autoConnect") === "1";
    if (!shouldAuto || autoConnectAttempted) return;
    const detected = getAllDetectedWallets();
    if (detected.length === 0) return;
    autoConnectAttempted = true;
    url.searchParams.delete("autoConnect");
    window.history.replaceState({}, document.title, url.toString());
    await finalizeProviderConnect(detected[0].provider, detected[0].name, "injected");
  } catch (e) {
    console.warn("AutoConnect skipped:", e?.message);
  }
}

function showWalletDisconnectNotice(message) {
  if (!message) return;
  let toast = document.getElementById("dexAutoDisconnectToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "dexAutoDisconnectToast";
    toast.className = "fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#131823] border border-amber-500/50 text-xs font-bold text-amber-200 shadow-2xl";
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.remove("hidden");
  clearTimeout(toast.__hideTimer);
  toast.__hideTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 4500);
}

function touchWalletActivity() {
  if (!walletAddress) return;
  lastWalletActivityMs = Date.now();
  try { localStorage.setItem("tataswap_wallet_last_active", String(lastWalletActivityMs)); } catch {}
}

function checkAutoDisconnectTimer() {
  if (!walletAddress || !lastWalletActivityMs) return;
  const elapsed = Date.now() - lastWalletActivityMs;
  if (elapsed >= WALLET_INACTIVITY_EXPIRY_MS) {
    disconnectWallet("Wallet auto-disconnected after 7 days without visiting HIMEX Swap.");
  }
}

async function verifyLiveWalletSessionOnStartup() {
  if (!walletAddress) return;
  if (lastWalletActivityMs > 0 && (Date.now() - lastWalletActivityMs) >= WALLET_INACTIVITY_EXPIRY_MS) {
    return disconnectWallet("Wallet auto-disconnected after 7 days without visiting HIMEX Swap.");
  }
  touchWalletActivity();
  if (walletMode === "injected") {
    const prov = getEvmProvider();
    if (prov?.request) {
      try {
        const accs = await prov.request({ method: "eth_accounts" });
        if (Array.isArray(accs) && accs.length > 0) {
          attachProviderEvents(prov);
        }
      } catch {}
    }
  }
}

function disconnectWallet(reasonMessage) {
  if (activeProvider?.disconnect) {
    try { activeProvider.disconnect(); } catch {}
  }
  if (wcActiveProviderInstance?.disconnect && wcActiveProviderInstance !== activeProvider) {
    try { wcActiveProviderInstance.disconnect(); } catch {}
  }
  activeProvider = null;
  wcActiveProviderInstance = null;
  wcPairingUri = "";
  wcConnecting = false;
  forceWalletPicker = false;
  expandedWalletId = null;
  walletAddress = null;
  walletMode = "none";
  walletProviderLabel = "Web3 Wallet";
  nativeBalanceVal = 0;
  lastWalletActivityMs = 0;
  localStorage.removeItem("tataswap_wallet");
  localStorage.removeItem("tataswap_wallet_mode");
  localStorage.removeItem("tataswap_wallet_label");
  localStorage.removeItem("tataswap_wallet_last_active");
  userLiquidityCache = { key: "", ts: 0, positions: [] };
  updateWalletHeaderUi();
  refreshWalletModalUi();
  renderPortfolioHoldings();
  renderAllUserLiquidityLists();
  refreshAddLiqSelectedPosition(false);
  if (typeof reasonMessage === "string" && reasonMessage) {
    showWalletDisconnectNotice(reasonMessage);
  }
}

async function connectInjectedWallet() {
  const detected = getAllDetectedWallets();
  if (detected.length > 0) {
    return connectDetectedIndex(0);
  }
  connectWeb3Wallet();
}

function setAdminWalletFeedback(msg, isError = false) {
  const el = document.getElementById("adminWalletFeedback");
  if (!el) return;
  el.innerText = msg;
  el.className = `text-xs font-semibold ${isError ? "text-red-400" : "text-emerald-400"}`;
  el.classList.remove("hidden");
}

async function connectManualAddress() {
  clearWalletModalError();
  if (!isOwnerWalletConnected()) {
    return setAdminWalletFeedback("Owner wallet required.", true);
  }
  const raw = (document.getElementById("manualWalletInput")?.value || "").trim();
  const isEvmAddr = /^0x[a-fA-F0-9]{40}$/.test(raw);
  if (!isEvmAddr) {
    return setAdminWalletFeedback("Please enter a valid 0x EVM wallet address.", true);
  }
  activeProvider = null;
  walletAddress = raw;
  walletMode = "address";
  walletProviderLabel = "Watch-Only Address";
  forceWalletPicker = false;
  localStorage.setItem("tataswap_wallet", walletAddress);
  localStorage.setItem("tataswap_wallet_mode", walletMode);
  localStorage.setItem("tataswap_wallet_label", walletProviderLabel);
  touchWalletActivity();
  updateWalletHeaderUi();
  setAdminWalletFeedback(`Connected Watch-Only: ${raw.slice(0, 6)}...${raw.slice(-4)}`);
  await refreshBalance();
}

async function fetchErc20Balance(tokenAddr, ownerAddr, decimals = 18) {
  try {
    if (!/^0x[a-fA-F0-9]{40}$/.test(tokenAddr) || !/^0x[a-fA-F0-9]{40}$/.test(ownerAddr)) return 0;
    const data = "0x70a08231" + ownerAddr.toLowerCase().replace("0x", "").padStart(64, "0");
    const hex = await rpcRequest("eth_call", [{ to: tokenAddr, data }, "latest"]);
    if (!hex || hex === "0x") return 0;
    return Number(BigInt(hex)) / Math.pow(10, decimals);
  } catch {
    return 0;
  }
}

function isNativeSelection(sym) {
  return sym === "NATIVE_HMX";
}

function getTokenBalanceForUi(sym) {
  if (sym === "NATIVE_HMX") return Number(nativeBalanceVal || 0);
  const net = NETWORKS[activeNetKey];
  if (net && sym === net.symbol && sym !== "HMX") {
    return Number(nativeBalanceVal || 0);
  }
  const tok = TOKENS.find(t => t.symbol === sym);
  return Number(tok?.balance || 0);
}

function populateSwapTokenSelects() {
  const selectIds = ["swapInToken", "swapOutToken", "addLiqTokenA", "addLiqTokenB", "remLiqTokenA", "remLiqTokenB"];
  for (const id of selectIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    const prev = el.value;
    el.innerHTML = TOKENS.map(t => `<option value="${escapeHtml(t.symbol)}">${escapeHtml(t.label || t.symbol)}</option>`).join("");
    if (prev && TOKENS.some(t => t.symbol === prev)) {
      el.value = prev;
    } else if (id === "swapOutToken" || id === "addLiqTokenB" || id === "remLiqTokenB") {
      el.value = TOKENS.some(t => t.symbol === "USDT") ? "USDT" : (TOKENS[1]?.symbol || TOKENS[0]?.symbol || "");
    } else {
      el.value = TOKENS.some(t => t.symbol === "NATIVE_HMX") ? "NATIVE_HMX" : (TOKENS[0]?.symbol || "");
    }
  }
  const sendEl = document.getElementById("sendAssetSelect");
  if (sendEl) {
    const prevSend = sendEl.value || "NATIVE";
    sendEl.innerHTML =
      `<option value="NATIVE">Native Coin (Active Chain)</option>` +
      TOKENS.filter(t => !t.isNative).map(t => `<option value="${escapeHtml(t.symbol)}">${escapeHtml(t.symbol)} (${escapeHtml(t.name)})</option>`).join("");
    if ([...sendEl.options].some(o => o.value === prevSend)) {
      sendEl.value = prevSend;
    }
  }
  const countEl = document.getElementById("dashTokensCount");
  if (countEl) countEl.innerText = TOKENS.length;
}

function updateSwapBalanceLabel() {
  const balEl = document.getElementById("swapBalIn");
  const inEl = document.getElementById("swapInToken");
  if (!balEl || !inEl) return;
  if (!walletAddress) {
    balEl.innerText = "Balance: --";
    return;
  }
  const sym = inEl.value;
  const bal = getTokenBalanceForUi(sym);
  balEl.innerText = `Balance: ${bal.toFixed(4)} ${getTokenShortSymbol(sym)}`;
}

function setSwapMax() {
  const sym = document.getElementById("swapInToken")?.value;
  const bal = getTokenBalanceForUi(sym);
  const maxVal = sym === "NATIVE_HMX" ? Math.max(0, bal - 0.005) : bal;
  const input = document.getElementById("swapAmountIn");
  if (input) {
    input.value = maxVal > 0 ? String(Number(maxVal.toFixed(6))) : "0";
    recalcSwap();
  }
}

function updateAddLiqBalanceLabels() {
  const symA = document.getElementById("addLiqTokenA")?.value || "NATIVE_HMX";
  const symB = document.getElementById("addLiqTokenB")?.value || "USDT";
  const elA = document.getElementById("addLiqBalA");
  const elB = document.getElementById("addLiqBalB");
  const lblA = getTokenDisplayLabel(symA);
  const lblB = getTokenDisplayLabel(symB);
  if (!walletAddress) {
    if (elA) elA.innerText = `${lblA} Balance: --`;
    if (elB) elB.innerText = `${lblB} Balance: --`;
  } else {
    const balA = getTokenBalanceForUi(symA);
    const balB = getTokenBalanceForUi(symB);
    if (elA) elA.innerText = `${lblA} Balance: ${balA.toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
    if (elB) elB.innerText = `${lblB} Balance: ${balB.toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
  }
  updateAddLiqAddrHint("addLiqAddrHintA", symA);
  updateAddLiqAddrHint("addLiqAddrHintB", symB);
  refreshAddLiqSelectedPosition(false);
}

async function updateAddLiqAddrHint(elId, sym) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (sym === "NATIVE_HMX") {
    el.className = "text-[10px] text-emerald-400 mt-1 px-1 truncate";
    el.innerText = "Native Gas Coin (wraps 1:1 to WHMX)";
    return;
  }
  const tok = TOKENS.find(t => t.symbol === sym);
  const addr = tok?.address || "";
  if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
    el.className = "text-[10px] text-amber-400 mt-1 px-1 truncate";
    el.innerText = "No contract address";
    return;
  }
  const shortAddr = `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  el.className = "text-[10px] text-gray-400 mt-1 px-1 truncate";
  el.innerText = `${shortAddr} (checking...)`;
  const deployed = await hasContractCodeCached(addr);
  const net = NETWORKS[activeNetKey];
  if (deployed) {
    el.className = "text-[10px] text-emerald-400 mt-1 px-1 truncate";
    el.innerText = `Live on ${net?.symbol || "Chain"}: ${shortAddr}`;
  } else {
    el.className = "text-[10px] text-amber-400 mt-1 px-1 truncate";
    el.innerText = `Not deployed on ${net?.name || "this chain"} — import 0x... above`;
  }
}

function setAddLiqMax(slot) {
  const sym = document.getElementById(slot === "A" ? "addLiqTokenA" : "addLiqTokenB")?.value;
  const bal = getTokenBalanceForUi(sym);
  const maxVal = sym === "NATIVE_HMX" ? Math.max(0, bal - 0.005) : bal;
  const input = document.getElementById(slot === "A" ? "addLiqAmtA" : "addLiqAmtB");
  if (input) {
    input.value = maxVal > 0 ? String(Number(maxVal.toFixed(6))) : "0";
  }
}

async function refreshBalance() {
  if (!walletAddress) return;
  const net = NETWORKS[activeNetKey];
  try {
    if (!walletAddress.startsWith("0x")) return;
    const hex = await rpcRequest("eth_getBalance", [walletAddress, "latest"]);
    nativeBalanceVal = Number(BigInt(hex)) / 1e18;
    const sym = net.symbol;
    document.getElementById("portBal").innerText = `${nativeBalanceVal.toFixed(4)} ${sym}`;

    await Promise.all(
      TOKENS.map(async (t) => {
        if (t.isNative) {
          t.balance = nativeBalanceVal;
          return;
        }
        if (/^0x[a-fA-F0-9]{40}$/.test(t.address) && t.address !== "0x0000000000000000000000000000000000001010") {
          t.balance = await fetchErc20Balance(t.address, walletAddress, t.decimals || 18);
        } else {
          t.balance = 0;
        }
      })
    );
    await scanOnChainUserLiquidityPositions(true).catch(() => []);
    updateSwapBalanceLabel();
    updateAddLiqBalanceLabels();
    renderPortfolioHoldings();
    const remPage = document.getElementById("page-remove-liq");
    if (remPage && !remPage.classList.contains("hidden")) {
      refreshRemoveLiqPoolInfo(false);
    }
  } catch (e) {
    console.error("Balance RPC error:", e);
  }
}

function renderPortfolioHoldings() {
  const net = NETWORKS[activeNetKey];
  const nativePrice = PRICES[net.symbol] || 0;
  let totalUsd = nativeBalanceVal * nativePrice;

  for (const t of TOKENS) {
    if (t.isNative) continue;
    const p = PRICES[t.symbol] ?? t.price ?? 0;
    totalUsd += (Number(t.balance) || 0) * p;
  }

  const lpUsd = walletAddress
    ? (userLiquidityCache.positions || []).reduce((sum, pos) => sum + (Number(pos.usdVal) || 0), 0)
    : 0;
  totalUsd += lpUsd;

  const usdEl = document.getElementById("portUsd");
  if (usdEl) usdEl.innerText = "$" + formatUsd(totalUsd);

  const listEl = document.getElementById("portTokensList");
  if (!listEl) return;

  const nativeRow = `
    <div class="card-darker rounded-xl p-3 flex justify-between items-center border border-yellow-500/30">
      <div>
        <div class="font-bold text-white">${net.symbol} <span class="text-gray-400 font-normal">(${net.name} Native)</span></div>
        <div class="text-[11px] text-gray-400">Live Market: $${formatUsd(nativePrice)}</div>
      </div>
      <div class="text-right">
        <div class="font-bold text-yellow-400">${nativeBalanceVal.toFixed(4)} ${net.symbol}</div>
        <div class="text-[11px] text-emerald-400">$${formatUsd(nativeBalanceVal * nativePrice)}</div>
      </div>
    </div>
  `;

  const tokenRows = TOKENS.filter(t => !t.isNative).map(t => {
    const p = PRICES[t.symbol] ?? t.price ?? 0;
    const bal = Number(t.balance) || 0;
    const valUsd = bal * p;
    return `
      <div class="card-darker rounded-xl p-3 flex justify-between items-center">
        <div>
          <div class="font-bold text-white">${t.symbol} <span class="text-gray-400 font-normal">${t.name}</span></div>
          <div class="text-[11px] text-gray-400">Market Price: $${formatUsd(p)}</div>
        </div>
        <div class="text-right">
          <div class="font-bold text-white">${bal.toFixed(4)} ${t.symbol}</div>
          <div class="text-[11px] text-emerald-400">$${formatUsd(valUsd)}</div>
        </div>
      </div>
    `;
  }).join("");

  listEl.innerHTML = nativeRow + tokenRows;
  renderAllUserLiquidityLists();
}

function recalcSwap() {
  const sIn = document.getElementById("swapInToken").value;
  const sOut = document.getElementById("swapOutToken").value;
  const amtIn = parseFloat(document.getElementById("swapAmountIn").value) || 0;
  const slip = parseFloat(document.getElementById("slippageVal").value) || 0.5;
  const pIn = PRICES[sIn] || TOKENS.find(t => t.symbol === sIn)?.price || 1;
  const pOut = PRICES[sOut] || TOKENS.find(t => t.symbol === sOut)?.price || 1;

  const isWrap = sIn === "NATIVE_HMX" && sOut === "WHMX";
  const isUnwrap = sIn === "WHMX" && sOut === "NATIVE_HMX";
  const isWrapUnwrap = isWrap || isUnwrap;

  const swapFeePct = getEffectiveSwapFeePct();
  const rate = isWrapUnwrap ? 1 : (pIn / pOut);
  const out = isWrapUnwrap ? amtIn : (amtIn * rate * (1 - swapFeePct / 100));
  const minRec = isWrapUnwrap ? amtIn : (out * (1 - slip / 100));

  const shortIn = getTokenShortSymbol(sIn);
  const shortOut = getTokenShortSymbol(sOut);

  document.getElementById("swapAmountOut").innerText = out.toFixed(4);
  document.getElementById("swapRate").innerText = `1 ${shortIn} = ${rate.toFixed(4)} ${shortOut}`;
  document.getElementById("swapMinRec").innerText = `${minRec.toFixed(4)} ${shortOut}`;

  const feeSplitEl = document.getElementById("swapFeeSplitText");
  if (feeSplitEl) {
    const lpPct = (swapFeePct * 0.8).toFixed(2);
    const protoPct = (swapFeePct * 0.2).toFixed(2);
    feeSplitEl.innerText = isWrap
      ? "0% Fee • 1:1 Wrap (Native → WHMX)"
      : (isUnwrap ? "0% Fee • 1:1 Unwrap (WHMX → Native)" : `${lpPct}% LP + ${protoPct}% Treasury`);
  }
  const btnEl = document.getElementById("swapSubmitBtn");
  if (btnEl) {
    btnEl.innerText = isWrap ? "Wrap HMX → WHMX (1:1)" : (isUnwrap ? "Unwrap WHMX → HMX (1:1)" : "Execute Swap");
  }

  const payUsdEl = document.getElementById("swapPayUsd");
  const outUsdEl = document.getElementById("swapOutUsd");
  if (payUsdEl) payUsdEl.innerText = `~$${formatUsd(amtIn * pIn)} USD`;
  if (outUsdEl) outUsdEl.innerText = `~$${formatUsd(out * pOut)} USD`;
  updateSwapBalanceLabel();

  if (typeof chartState !== "undefined") {
    const activePairKey = `${sIn}_${sOut}_${chartState.interval}`;
    if (chartState.lastPairKey !== activePairKey) {
      loadSwapOhlcChart(false);
    }
  }
}

function flipSwap() {
  const el1 = document.getElementById("swapInToken");
  const el2 = document.getElementById("swapOutToken");
  const t = el1.value;
  el1.value = el2.value;
  el2.value = t;
  recalcSwap();
  loadSwapOhlcChart(false);
}

// ABI Helpers for Real EVM Transactions
function padHex32(hexNoPrefix) {
  return hexNoPrefix.padStart(64, "0");
}

function encodeAbiStringHex(str) {
  const bytes = new TextEncoder().encode(String(str || ""));
  const lenHex = padHex32(bytes.length.toString(16));
  let dataHex = Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
  const rem = dataHex.length % 64;
  if (rem !== 0) dataHex += "0".repeat(64 - rem);
  const full = lenHex + (dataHex || "");
  return { hex: full, byteLen: full.length / 2 };
}

function toWeiBigInt(amountStr, decimals = 18) {
  let clean = String(amountStr || "0").trim();
  const num = Number(clean);
  if (!clean || !Number.isFinite(num) || num <= 0) return 0n;
  if (/[eE]/.test(clean)) {
    clean = num.toFixed(Math.min(decimals, 20));
  }
  const [wholeRaw, fracRaw = ""] = clean.split(".");
  const whole = wholeRaw.replace(/\D/g, "") || "0";
  const frac = fracRaw.replace(/\D/g, "");
  const paddedFrac = (frac + "0".repeat(decimals)).slice(0, decimals);
  return BigInt(whole) * (10n ** BigInt(decimals)) + BigInt(paddedFrac || "0");
}

function encodeErc20Transfer(toAddr, amountWei) {
  return "0xa9059cbb" + padHex32(toAddr.toLowerCase().replace("0x", "")) + padHex32(amountWei.toString(16));
}

function encodeErc20Approve(spenderAddr, amountWei) {
  return "0x095ea7b3" + padHex32(spenderAddr.toLowerCase().replace("0x", "")) + padHex32(amountWei.toString(16));
}

async function waitForTxReceipt(txHash, maxWaitMs = 45000) {
  const timeoutMs = (typeof maxWaitMs === "number" && Number.isFinite(maxWaitMs) && maxWaitMs > 0) ? maxWaitMs : 45000;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const receipt = await rpcRequest("eth_getTransactionReceipt", [txHash]);
      if (receipt && receipt.blockNumber) {
        if (receipt.status === "0x0") {
          throw new Error("Transaction reverted on-chain (0 coins moved). Check contract setup or token balance.");
        }
        return receipt;
      }
    } catch (e) {
      if (e && String(e.message || "").toLowerCase().includes("reverted")) throw e;
    }
    await new Promise(r => setTimeout(r, 1500));
  }
  return null;
}

async function fetchErc20BalanceRaw(tokenAddr, ownerAddr) {
  const data = "0x70a08231" + ownerAddr.toLowerCase().replace("0x", "").padStart(64, "0");
  const hex = await rpcRequest("eth_call", [{ to: tokenAddr, data }, "latest"]);
  if (!hex || hex === "0x") return 0n;
  return BigInt(hex);
}

async function verifyRouterFactoryOnChain(routerAddr, expectedFactoryAddr) {
  const routerCode = await rpcRequest("eth_getCode", [routerAddr, "latest"]);
  if (!routerCode || routerCode === "0x") {
    throw new Error(`Router address (${routerAddr.slice(0, 10)}...) has no contract code on this network.`);
  }
  const fHex = await rpcRequest("eth_call", [{ to: routerAddr, data: "0xc45a0155" }, "latest"]).catch(() => "0x");
  if (!fHex || fHex.length < 66) {
    throw new Error("Configured Router contract does not expose factory(). Please deploy HIMEX Swap Router properly.");
  }
  const configuredFactory = "0x" + fHex.slice(-40);
  if (/^0x0{40}$/i.test(configuredFactory)) {
    throw new Error("Router factory() is 0x0. Redeploy HIMEX Swap Router with Factory address.");
  }
  const factoryCode = await rpcRequest("eth_getCode", [configuredFactory, "latest"]);
  if (!factoryCode || factoryCode === "0x") {
    throw new Error(
      `HIMEX Swap Router (${routerAddr.slice(0, 10)}...) was deployed with _factory = ${configuredFactory} (a wallet address, NOT Factory contract ${expectedFactoryAddr}). Redeploy Router passing _factory = ${expectedFactoryAddr} and update it in Admin -> Contracts.`
    );
  }
  return configuredFactory;
}

async function verifyRouterWethOnChain(routerAddr, expectedWhmxAddr) {
  const wHex = await rpcRequest("eth_call", [{ to: routerAddr, data: "0xad5c4648" }, "latest"]).catch(() => "0x");
  if (!wHex || wHex.length < 66) {
    throw new Error(
      `Your deployed HIMEX Swap Router (${routerAddr.slice(0, 10)}...) does not support Native HMX coin yet (missing WETH()). Deploy WHMX.sol and the updated Router(factory, WHMX) contract, then save both in Admin -> Contracts.`
    );
  }
  const onChainWeth = "0x" + wHex.slice(-40);
  if (/^0x0{40}$/i.test(onChainWeth)) {
    throw new Error("Router WETH() is 0x0. Redeploy HIMEX Swap Router with your WHMX.sol address.");
  }
  const wCode = await rpcRequest("eth_getCode", [onChainWeth, "latest"]);
  if (!wCode || wCode === "0x") {
    throw new Error(`Router WETH() points to ${onChainWeth} which has no contract code on this chain.`);
  }
  if (/^0x[a-fA-F0-9]{40}$/.test(expectedWhmxAddr) && expectedWhmxAddr.toLowerCase() !== onChainWeth.toLowerCase()) {
    throw new Error(
      `Configured WHMX address (${expectedWhmxAddr}) does not match Router.WETH() (${onChainWeth}). Update Admin -> Contracts.`
    );
  }
  syncWhmxTokenAddress(onChainWeth);
  return onChainWeth;
}

async function resolveWhmxForNativeAction(cfg) {
  if (/^0x[a-fA-F0-9]{40}$/.test(cfg.whmx)) {
    const wCode = await rpcRequest("eth_getCode", [cfg.whmx, "latest"]);
    if (wCode && wCode !== "0x") return cfg.whmx;
  }
  if (/^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
    const wHex = await rpcRequest("eth_call", [{ to: cfg.router, data: "0xad5c4648" }, "latest"]).catch(() => "0x");
    if (wHex && wHex.length >= 66) {
      const addr = "0x" + wHex.slice(-40);
      if (!/^0x0{40}$/i.test(addr)) {
        syncWhmxTokenAddress(addr);
        return addr;
      }
    }
  }
  throw new Error(
    "WHMX.sol contract is not deployed/configured yet. Deploy WHMX.sol and updated HIMEX Swap Router(factory, WHMX), then save them in Admin -> Contracts."
  );
}

async function preflightEstimateGas(txObj, contextLabel) {
  try {
    await rpcRequest("eth_estimateGas", [txObj]);
  } catch (err) {
    throw new Error(`${contextLabel} simulation reverted on-chain: ${err?.message || "execution reverted"}`);
  }
}

async function ensureErc20Allowance(provider, tokenAddr, spenderAddr, amountWei, statusEl, tokenLabel) {
  try {
    const data =
      "0xdd62ed3e" +
      padHex32(walletAddress.toLowerCase().replace("0x", "")) +
      padHex32(spenderAddr.toLowerCase().replace("0x", ""));
    const hex = await rpcRequest("eth_call", [{ to: tokenAddr, data }, "latest"]);
    if (hex && hex !== "0x" && BigInt(hex) >= amountWei) {
      return;
    }
  } catch {}
  if (statusEl) {
    statusEl.innerText = `Step 1: Confirm ${tokenLabel || "token"} Approve in your wallet...`;
    statusEl.classList.remove("hidden");
  }
  const approveTx = await provider.request({
    method: "eth_sendTransaction",
    params: [{ from: walletAddress, to: tokenAddr, data: encodeErc20Approve(spenderAddr, amountWei) }]
  });
  if (statusEl) {
    statusEl.innerText = `Waiting for ${tokenLabel || "token"} approval confirmation...`;
  }
  await waitForTxReceipt(approveTx);
}

async function resolvePoolFeeTierOnChain(factoryAddr, tokenAAddr, tokenBAddr, preferredFeePpm = 3000) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(factoryAddr)) return preferredFeePpm;
  const candidates = Array.from(new Set([preferredFeePpm, 3000, 2500, 500, 10000, 75, 375, 9000]));
  for (const tier of candidates) {
    try {
      const data =
        "0x1698ee82" +
        padHex32(tokenAAddr.toLowerCase().replace("0x", "")) +
        padHex32(tokenBAddr.toLowerCase().replace("0x", "")) +
        padHex32(tier.toString(16));
      const hex = await rpcRequest("eth_call", [{ to: factoryAddr, data }, "latest"]);
      if (hex && hex.length >= 66) {
        const poolAddr = "0x" + hex.slice(-40);
        if (!/^0x0{40}$/i.test(poolAddr)) {
          return tier;
        }
      }
    } catch {}
  }
  return preferredFeePpm;
}

function saveLocalTx(entry) {
  const list = JSON.parse(localStorage.getItem("tataswap_tx_history") || "[]");
  list.unshift({ ...entry, timestamp: new Date().toISOString() });
  localStorage.setItem("tataswap_tx_history", JSON.stringify(list.slice(0, 30)));
  renderLocalHistory();
}

function clearLocalHistory() {
  localStorage.removeItem("tataswap_tx_history");
  renderLocalHistory();
}

function renderLocalHistory(backendListings = []) {
  const el = document.getElementById("historyList");
  if (!el) return;
  const localTxs = JSON.parse(localStorage.getItem("tataswap_tx_history") || "[]");
  let html = "";

  for (let i = 0; i < localTxs.length; i++) {
    const tx = localTxs[i];
    const safeHash = escapeHtml(tx.txHash || "");
    const badgeId = `histStatus_${i}`;
    html += `
      <div class="p-3 rounded-xl bg-[#0d111a] border border-emerald-500/30 mb-2 flex justify-between items-center gap-2">
        <div class="min-w-0">
          <div class="font-bold text-white flex items-center gap-2 flex-wrap">
            <span>${escapeHtml(tx.title)}</span>
            <span id="${badgeId}" class="px-1.5 py-0.5 rounded bg-gray-800 text-[10px] text-gray-300 font-semibold">Checking...</span>
          </div>
          <div class="text-[11px] text-gray-400 font-mono truncate">${escapeHtml(tx.subtitle)}</div>
        </div>
        <a href="${escapeHtml(tx.explorerUrl)}" target="_blank" rel="noopener" class="text-xs font-mono text-cyan-400 hover:underline shrink-0">${safeHash.slice(0, 10)}... &nearr;</a>
      </div>
    `;
  }

  for (const l of backendListings) {
    html += `
      <div class="p-3 rounded-xl bg-[#0d111a] border border-gray-800 mb-2 flex justify-between items-center">
        <div>
          <div class="font-bold text-white">Listed ${escapeHtml(l.symbol)} (${escapeHtml(l.name)})</div>
          <div class="text-[11px] text-gray-400 font-mono">Fee: ${escapeHtml(l.fee_paid)} USDT &rarr; ${escapeHtml(l.fee_receiver)}</div>
        </div>
        <div class="text-xs font-mono text-yellow-400">${escapeHtml(String(l.tx_hash || "")).slice(0, 10)}...</div>
      </div>
    `;
  }

  el.innerHTML = html || "No transactions broadcast yet. Send a coin, swap, or list a token to see live on-chain receipts here.";

  localTxs.forEach(async (tx, idx) => {
    const badge = document.getElementById(`histStatus_${idx}`);
    if (!badge || !tx.txHash) return;
    try {
      const rec = await rpcRequest("eth_getTransactionReceipt", [tx.txHash]);
      if (!rec) {
        badge.innerText = "Not Confirmed";
        badge.className = "px-1.5 py-0.5 rounded bg-amber-500/15 text-[10px] text-amber-300 font-semibold";
      } else if (rec.status === "0x1") {
        badge.innerText = "Confirmed";
        badge.className = "px-1.5 py-0.5 rounded bg-emerald-500/15 text-[10px] text-emerald-300 font-semibold";
      } else {
        badge.innerText = "Reverted (0 coins moved)";
        badge.className = "px-1.5 py-0.5 rounded bg-red-500/15 text-[10px] text-red-300 font-semibold";
      }
    } catch {
      badge.innerText = "Pending / Unknown";
    }
  });
}

async function sendRealCrypto() {
  const statusEl = document.getElementById("sendTxStatus");
  const asset = document.getElementById("sendAssetSelect").value;
  const amountStr = document.getElementById("sendAmountInput").value.trim();
  const toAddr = document.getElementById("sendToInput").value.trim();
  const net = NETWORKS[activeNetKey];

  if (!amountStr || Number(amountStr) <= 0) return alert("Enter a valid positive amount.");
  if (!/^0x[a-fA-F0-9]{40}$/.test(toAddr)) return alert("Enter a valid 0x recipient address.");

  const provider = getEvmProvider();
  const amountWei = toWeiBigInt(amountStr, 18);

  if (!provider) {
    if (asset === "NATIVE") {
      const mmSendUrl = `https://link.metamask.io/send/${toAddr}@${net.chainId}?value=${amountWei.toString()}`;
      statusEl.innerHTML = `<span class="text-cyan-300">Opening MetaMask App to sign real ${amountStr} ${net.symbol} transfer...</span>`;
      statusEl.classList.remove("hidden");
      window.open(mmSendUrl, "_blank");
      return;
    }
    return connectWeb3Wallet();
  }

  try {
    if (!walletAddress) {
      const accs = await provider.request({ method: "eth_requestAccounts" });
      walletAddress = accs[0];
      updateWalletHeaderUi();
    }
    await ensureEvmChain(provider, net);
    statusEl.innerHTML = `<span class="text-yellow-400">Checking balance &amp; waiting for signature...</span>`;
    statusEl.classList.remove("hidden");

    let txParams;
    if (asset === "NATIVE") {
      const balHex = await rpcRequest("eth_getBalance", [walletAddress, "latest"]);
      if (BigInt(balHex || "0x0") < amountWei) {
        throw new Error(`Insufficient ${net.symbol} balance.`);
      }
      txParams = {
        from: walletAddress,
        to: toAddr,
        value: "0x" + amountWei.toString(16)
      };
    } else {
      const tok = TOKENS.find(t => t.symbol === asset);
      if (!tok) return alert("Token contract not found.");
      const tokWei = toWeiBigInt(amountStr, tok.decimals || 18);
      const tokBal = await fetchErc20BalanceRaw(tok.address, walletAddress);
      if (tokBal < tokWei) {
        throw new Error(`Insufficient ${tok.symbol} balance.`);
      }
      txParams = {
        from: walletAddress,
        to: tok.address,
        data: encodeErc20Transfer(toAddr, tokWei)
      };
    }

    await preflightEstimateGas(txParams, "Transfer");
    const txHash = await provider.request({ method: "eth_sendTransaction", params: [txParams] });
    const expUrl = `${net.explorer}/tx/${txHash}`;
    statusEl.innerHTML = `<span class="text-cyan-300 font-bold">Tx Sent — waiting for on-chain confirmation... (<a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a>)</span>`;
    const receipt = await waitForTxReceipt(txHash);
    if (!receipt) {
      statusEl.innerHTML = `<span class="text-amber-300 font-bold">Broadcasted, pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 14)}...</a></span>`;
      return;
    }
    statusEl.innerHTML = `<span class="text-emerald-400 font-bold">Confirmed! Tx: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 14)}...</a></span>`;
    saveLocalTx({
      title: `Sent ${amountStr} ${asset === "NATIVE" ? net.symbol : asset}`,
      subtitle: `To ${toAddr.slice(0, 8)}...${toAddr.slice(-6)} on ${net.name}`,
      txHash,
      explorerUrl: expUrl
    });
    await refreshBalance();
  } catch (err) {
    statusEl.innerHTML = `<span class="text-red-400">Tx Cancelled / Error: ${escapeHtml(err.message)}</span>`;
    statusEl.classList.remove("hidden");
  }
}

function getContractConfig() {
  const storedRouter = (localStorage.getItem("tataswap_router_addr") || "").trim();
  const routerLow = storedRouter.toLowerCase();
  const isBadRouter =
    !storedRouter ||
    routerLow === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2ee" ||
    routerLow === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2eb" ||
    routerLow === "0xafde735ca2943a7f6bd46bf751332c5ef508b381" ||
    routerLow === "0x5a6d48dea74a24c2673db1a03d5a14524990b056" ||
    routerLow === "0x17dc53c8808f11e2705a4b73179168f87ed718d2" ||
    routerLow === "0xc5b708faf468ecfb7de380f4ae5db112065ffb7a" ||
    routerLow === OFFICIAL_WHMX_ADDRESS.toLowerCase() ||
    routerLow === OFFICIAL_FACTORY_ADDRESS.toLowerCase() ||
    routerLow === "0x6f04da57c7ec4de6627e754c3379e484399505d2";
  const safeRouter = isBadRouter ? (routerAddressCache || OFFICIAL_ROUTER_ADDRESS) : storedRouter;
  const storedPool = (localStorage.getItem("tataswap_pool_addr") || "").trim();
  const poolLow = storedPool.toLowerCase();
  const safePool = (!storedPool || poolLow === "0xc1b48aa32ba8e5fe1754aafc871475dfe358cba5" || poolLow === "0xf0aefa9407a0181390653d99f4a7b9d489884028" || poolLow === OFFICIAL_HMX_TOKEN_ADDRESS.toLowerCase())
    ? (poolAddressCache || OFFICIAL_POOL_ADDRESS)
    : storedPool;
  const storedFactory = (localStorage.getItem("tataswap_factory_addr") || "").trim();
  const factoryLow = storedFactory.toLowerCase();
  const safeFactory = (!storedFactory || factoryLow === "0xc621b4d0456e83a9a89541b366d0cdbcde35a2eb" || factoryLow === "0x4c63018cfad35142a42a857ee79ed9151ded019a" || factoryLow === OFFICIAL_WHMX_ADDRESS.toLowerCase())
    ? (factoryAddressCache || OFFICIAL_FACTORY_ADDRESS)
    : storedFactory;
  const storedWhmx = (localStorage.getItem("tataswap_whmx_addr") || localStorage.getItem("tataswap_wtata_addr") || "").trim();
  const safeWhmx = storedWhmx || whmxAddressCache || OFFICIAL_WHMX_ADDRESS;
  const storedFeeManager = (localStorage.getItem("tataswap_feemanager_addr") || "").trim();
  const safeFeeManager = storedFeeManager || feeManagerAddressCache || OFFICIAL_FEE_MANAGER_ADDRESS;
  const storedBridgeVault = (localStorage.getItem("tataswap_bridge_vault_addr") || "").trim();
  const safeBridgeVault = storedBridgeVault || bridgeVaultAddressCache || OFFICIAL_BRIDGE_VAULT_HIMEX;
  return {
    factory: safeFactory,
    pool: safePool,
    whmx: safeWhmx,
    router: safeRouter,
    listing: (localStorage.getItem("tataswap_listing_addr") || "").trim() || OFFICIAL_LISTING_FEE_ADDRESS,
    feeManager: safeFeeManager,
    bridgeVault: safeBridgeVault
  };
}

function loadContractConfig() {
  const cfg = getContractConfig();
  const fEl = document.getElementById("cfgFactoryAddr");
  const pEl = document.getElementById("cfgPoolAddr");
  const wEl = document.getElementById("cfgWhmxAddr");
  const rEl = document.getElementById("cfgRouterAddr");
  const lEl = document.getElementById("cfgListingAddr");
  const fmEl = document.getElementById("cfgFeeManagerAddr");
  const bvEl = document.getElementById("cfgBridgeVaultAddr");
  const wcEl = document.getElementById("cfgWcProjectId");
  if (fEl) fEl.value = cfg.factory;
  if (pEl) pEl.value = cfg.pool;
  if (wEl) wEl.value = cfg.whmx;
  if (rEl) rEl.value = cfg.router;
  if (lEl) lEl.value = cfg.listing;
  if (fmEl) fmEl.value = cfg.feeManager;
  if (bvEl) bvEl.value = cfg.bridgeVault;
  if (wcEl) wcEl.value = wcProjectIdCache || DEFAULT_WC_PROJECT_ID;
}

function renderAdminOwnerAccess() {
  const isOwner = isOwnerWalletConnected();
  const gate = document.getElementById("adminOwnerGate");
  const content = document.getElementById("adminDashboardContent");
  if (gate) gate.classList.toggle("hidden", isOwner);
  if (content) content.classList.toggle("hidden", !isOwner);
}

function saveContractConfig() {
  if (!isOwnerWalletConnected()) return;
  const factory = (document.getElementById("cfgFactoryAddr")?.value || "").trim() || OFFICIAL_FACTORY_ADDRESS;
  const pool = (document.getElementById("cfgPoolAddr")?.value || "").trim() || OFFICIAL_POOL_ADDRESS;
  const whmx = (document.getElementById("cfgWhmxAddr")?.value || "").trim();
  const router = (document.getElementById("cfgRouterAddr")?.value || "").trim() || OFFICIAL_ROUTER_ADDRESS;
  const listing = (document.getElementById("cfgListingAddr")?.value || "").trim() || OFFICIAL_LISTING_FEE_ADDRESS;
  const feeManager = (document.getElementById("cfgFeeManagerAddr")?.value || "").trim() || OFFICIAL_FEE_MANAGER_ADDRESS;
  const bridgeVault = (document.getElementById("cfgBridgeVaultAddr")?.value || "").trim() || OFFICIAL_BRIDGE_VAULT_HIMEX;
  factoryAddressCache = factory;
  poolAddressCache = pool;
  whmxAddressCache = whmx;
  routerAddressCache = router;
  feeManagerAddressCache = feeManager;
  bridgeVaultAddressCache = bridgeVault;
  localStorage.setItem("tataswap_factory_addr", factory);
  localStorage.setItem("tataswap_pool_addr", pool);
  localStorage.setItem("tataswap_whmx_addr", whmx);
  localStorage.setItem("tataswap_wtata_addr", whmx);
  localStorage.setItem("tataswap_router_addr", router);
  localStorage.setItem("tataswap_listing_addr", listing);
  localStorage.setItem("tataswap_feemanager_addr", feeManager);
  localStorage.setItem("tataswap_bridge_vault_addr", bridgeVault);
  if (bridgeConfigCache?.vaults) bridgeConfigCache.vaults.himex = bridgeVault;
  const wTok = TOKENS.find(t => t.symbol === "WHMX");
  if (wTok) wTok.address = whmx;
  const msg = document.getElementById("cfgSaveMsg");
  if (msg) {
    msg.classList.remove("hidden");
    setTimeout(() => msg.classList.add("hidden"), 2500);
  }
}

function renderAdminFeeControls() {
  const listEl = document.getElementById("adminEditListingFeeInput");
  const swapEl = document.getElementById("adminEditSwapFeeInput");
  const brEl = document.getElementById("adminEditBridgeFeeInput");
  const recEl = document.getElementById("adminEditFeeReceiverInput");
  if (listEl) listEl.value = getEffectiveListingFeeUsdt().toFixed(2);
  if (swapEl) swapEl.value = getEffectiveSwapFeePct().toFixed(2);
  if (brEl) brEl.value = (getEffectiveBridgeFeeBps() / 100).toFixed(2);
  if (recEl) recEl.value = getEffectiveFeeReceiver();
}

function setAdminFeeStatus(html, tone = "info") {
  const el = document.getElementById("adminFeeStatus");
  if (!el) return;
  const clsMap = {
    info: "rounded-lg p-2.5 bg-[#090c12] border border-cyan-500/40 text-xs text-cyan-300",
    success: "rounded-lg p-2.5 bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-300",
    error: "rounded-lg p-2.5 bg-red-500/10 border border-red-500/40 text-xs text-red-300"
  };
  el.className = clsMap[tone] || clsMap.info;
  el.innerHTML = html;
  el.classList.remove("hidden");
}

function saveAdminFeeOverridesUi() {
  if (!isOwnerWalletConnected()) return;
  const listingFee = parseFloat(document.getElementById("adminEditListingFeeInput")?.value);
  const swapFeePct = parseFloat(document.getElementById("adminEditSwapFeeInput")?.value);
  const bridgeFeePct = parseFloat(document.getElementById("adminEditBridgeFeeInput")?.value);
  const feeReceiver = (document.getElementById("adminEditFeeReceiverInput")?.value || "").trim();

  if (!Number.isFinite(listingFee) || listingFee < 0) {
    return setAdminFeeStatus("Enter a valid Listing Fee (>= 0 USDT).", "error");
  }
  if (!Number.isFinite(swapFeePct) || swapFeePct < 0 || swapFeePct > 1) {
    return setAdminFeeStatus("Swap Fee must be between 0% and 1.00%.", "error");
  }
  if (!Number.isFinite(bridgeFeePct) || bridgeFeePct < 0 || bridgeFeePct > 5) {
    return setAdminFeeStatus("Bridge Fee must be between 0% and 5.00%.", "error");
  }
  if (!/^0x[a-fA-F0-9]{40}$/.test(feeReceiver)) {
    return setAdminFeeStatus("Enter a valid 42-character 0x Fee Receiver address.", "error");
  }

  adminFeeState = {
    listingFeeUsdt: listingFee,
    swapFeePct,
    bridgeFeePct,
    bridgeFeeCustomized: true,
    feeReceiver
  };
  bridgeConfigCache.feeBps = Math.round(bridgeFeePct * 100);
  persistAdminFeeOverrides();
  applyEffectiveFeeUi();
  renderAdminFeeControls();
  setAdminFeeStatus(
    `UI Fees Saved! Listing: <strong>${listingFee.toFixed(2)} USDT</strong> • Swap: <strong>${swapFeePct.toFixed(2)}%</strong> • Bridge: <strong>${bridgeFeePct.toFixed(2)}%</strong> • Receiver: <span class="font-mono">${escapeHtml(feeReceiver.slice(0, 8))}...${escapeHtml(feeReceiver.slice(-6))}</span>`,
    "success"
  );
}

async function syncAdminFeesFromChain() {
  if (!isOwnerWalletConnected()) return;
  const cfg = getContractConfig();
  setAdminFeeStatus("Reading live fee settings from HIMEX Smart Chain contracts...", "info");
  try {
    const himexRpc = async (method, params) => {
      const res = await fetch(NETWORKS.himex.rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message || "RPC error");
      return data.result;
    };

    const [listFeeHex, listRecHex, swapFeeHex, bridgeFeeHex] = await Promise.all([
      himexRpc("eth_call", [{ to: cfg.listing, data: "0xa0f918ea" }, "latest"]).catch(() => null), // listingFeeAmount()
      himexRpc("eth_call", [{ to: cfg.listing, data: "0xb3f00674" }, "latest"]).catch(() => null), // feeReceiver()
      himexRpc("eth_call", [{ to: cfg.feeManager, data: "0x03df7396" }, "latest"]).catch(() => null), // defaultSwapFee()
      himexRpc("eth_call", [{ to: cfg.bridgeVault, data: "0x4f6aa42b" }, "latest"]).catch(() => null) // bridgeFeeBps()
    ]);

    if (listFeeHex && listFeeHex !== "0x") {
      const usdtTok = TOKENS.find(t => t.symbol === "USDT");
      const dec = usdtTok?.decimals || 18;
      adminFeeState.listingFeeUsdt = Number(BigInt(listFeeHex)) / (10 ** dec);
    }
    if (listRecHex && listRecHex.length >= 66) {
      const recAddr = "0x" + listRecHex.slice(-40);
      if (/^0x[a-fA-F0-9]{40}$/.test(recAddr) && recAddr !== "0x0000000000000000000000000000000000000000") {
        adminFeeState.feeReceiver = recAddr;
      }
    }
    if (swapFeeHex && swapFeeHex !== "0x") {
      adminFeeState.swapFeePct = Number(BigInt(swapFeeHex)) / 10000;
    }
    if (bridgeFeeHex && bridgeFeeHex !== "0x") {
      const bps = Number(BigInt(bridgeFeeHex));
      adminFeeState.bridgeFeePct = bps / 100;
      adminFeeState.bridgeFeeCustomized = true;
      bridgeConfigCache.feeBps = bps;
    }

    persistAdminFeeOverrides();
    renderAdminFeeControls();
    applyEffectiveFeeUi();
    setAdminFeeStatus("Synced live on-chain Listing Fee, Swap Fee, Bridge Fee & Receiver from HIMEX Smart Chain!", "success");
  } catch (err) {
    setAdminFeeStatus(`Chain sync failed: ${escapeHtml(err.message)}`, "error");
  }
}

async function sendOwnerAdminFeeTx(targetContract, calldata, label) {
  if (!isOwnerWalletConnected()) return null;
  const provider = getEvmProvider();
  if (!provider) {
    connectWeb3Wallet();
    throw new Error("Connect an EVM wallet extension or WalletConnect to sign on-chain.");
  }
  const himexNet = NETWORKS.himex;
  await ensureEvmChain(provider, himexNet);
  setAdminFeeStatus(`Confirm ${escapeHtml(label)} transaction in your Owner Wallet...`, "info");
  const txParams = { from: walletAddress, to: targetContract, value: "0x0", data: calldata };
  await preflightEstimateGas(txParams, label);
  const txHash = await provider.request({ method: "eth_sendTransaction", params: [txParams] });
  const expUrl = `${himexNet.explorer}/tx/${txHash}`;
  setAdminFeeStatus(`${escapeHtml(label)} sent — waiting confirmation... (<a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a>)`, "info");
  const receipt = await waitForTxReceipt(txHash);
  if (!receipt) {
    setAdminFeeStatus(`${escapeHtml(label)} submitted (pending confirmation): <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 14)}...</a>`, "info");
    return txHash;
  }
  saveLocalTx({
    title: `Admin Update: ${label}`,
    subtitle: `Contract ${targetContract.slice(0, 8)}...${targetContract.slice(-6)}`,
    txHash,
    explorerUrl: expUrl
  });
  setAdminFeeStatus(`${escapeHtml(label)} confirmed on-chain! Tx: <a href="${expUrl}" target="_blank" class="underline font-bold">${txHash.slice(0, 14)}...</a>`, "success");
  return txHash;
}

async function updateListingFeeOnChain() {
  if (!isOwnerWalletConnected()) return;
  const raw = (document.getElementById("adminEditListingFeeInput")?.value || "").trim();
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return setAdminFeeStatus("Enter a valid Listing Fee (>= 0 USDT).", "error");
  try {
    const cfg = getContractConfig();
    const usdtTok = TOKENS.find(t => t.symbol === "USDT");
    const feeWei = toWeiBigInt(raw, usdtTok?.decimals || 18);
    // setListingFee(uint256) -> 0x131dbd09
    const calldata = "0x131dbd09" + padHex32(feeWei.toString(16));
    await sendOwnerAdminFeeTx(cfg.listing, calldata, `Listing Fee = ${num.toFixed(2)} USDT`);
    adminFeeState.listingFeeUsdt = num;
    persistAdminFeeOverrides();
    applyEffectiveFeeUi();
  } catch (err) {
    setAdminFeeStatus(`Listing Fee update failed: ${escapeHtml(err.message)}`, "error");
  }
}

async function updateSwapFeeOnChain() {
  if (!isOwnerWalletConnected()) return;
  const num = parseFloat(document.getElementById("adminEditSwapFeeInput")?.value);
  if (!Number.isFinite(num) || num < 0 || num > 1) {
    return setAdminFeeStatus("Swap Fee must be between 0% and 1.00%.", "error");
  }
  try {
    const cfg = getContractConfig();
    const scaled = Math.min(10000, Math.max(0, Math.round(num * 10000))); // 0.25% -> 2500
    // setSwapFee(uint24) -> 0xe4c3a8f8
    const calldata = "0xe4c3a8f8" + padHex32(scaled.toString(16));
    await sendOwnerAdminFeeTx(cfg.feeManager, calldata, `Default Swap Fee = ${num.toFixed(2)}%`);
    adminFeeState.swapFeePct = num;
    persistAdminFeeOverrides();
    applyEffectiveFeeUi();
  } catch (err) {
    setAdminFeeStatus(`Swap Fee update failed: ${escapeHtml(err.message)}`, "error");
  }
}

async function updateBridgeFeeOnChain() {
  if (!isOwnerWalletConnected()) return;
  const num = parseFloat(document.getElementById("adminEditBridgeFeeInput")?.value);
  if (!Number.isFinite(num) || num < 0 || num > 5) {
    return setAdminFeeStatus("Bridge Fee must be between 0% and 5.00%.", "error");
  }
  try {
    const cfg = getContractConfig();
    const bps = Math.min(500, Math.max(0, Math.round(num * 100))); // 0.10% -> 10
    // setBridgeFeeBps(uint256) -> 0x5fc4bbb5
    const calldata = "0x5fc4bbb5" + padHex32(bps.toString(16));
    await sendOwnerAdminFeeTx(cfg.bridgeVault, calldata, `Bridge Fee = ${num.toFixed(2)}% (${bps} bps)`);
    adminFeeState.bridgeFeePct = num;
    adminFeeState.bridgeFeeCustomized = true;
    bridgeConfigCache.feeBps = bps;
    persistAdminFeeOverrides();
    applyEffectiveFeeUi();
  } catch (err) {
    setAdminFeeStatus(`Bridge Fee update failed: ${escapeHtml(err.message)}`, "error");
  }
}

async function updateFeeReceiverOnChain() {
  if (!isOwnerWalletConnected()) return;
  const receiver = (document.getElementById("adminEditFeeReceiverInput")?.value || "").trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(receiver)) {
    return setAdminFeeStatus("Enter a valid 42-character 0x Fee Receiver address.", "error");
  }
  try {
    const cfg = getContractConfig();
    const addrArg = padHex32(receiver.toLowerCase().replace("0x", ""));
    // 1. HimexSwapListingFee.setFeeReceiver(address) -> 0xefdcd974
    await sendOwnerAdminFeeTx(cfg.listing, "0xefdcd974" + addrArg, "ListingFee Receiver");
    // 2. HimexSwapBridgeVault.setFeeReceiver(address) -> 0xefdcd974
    if (/^0x[a-fA-F0-9]{40}$/.test(cfg.bridgeVault)) {
      await sendOwnerAdminFeeTx(cfg.bridgeVault, "0xefdcd974" + addrArg, "BridgeVault Receiver");
    }
    // 3. HimexSwapFeeManager.setProtocolTreasury(address) -> 0x0c5a61f8
    if (/^0x[a-fA-F0-9]{40}$/.test(cfg.feeManager)) {
      await sendOwnerAdminFeeTx(cfg.feeManager, "0x0c5a61f8" + addrArg, "FeeManager Treasury");
    }
    adminFeeState.feeReceiver = receiver;
    persistAdminFeeOverrides();
    applyEffectiveFeeUi();
  } catch (err) {
    setAdminFeeStatus(`Fee Receiver update failed: ${escapeHtml(err.message)}`, "error");
  }
}

function saveAdminWcProjectId() {
  if (!isOwnerWalletConnected()) return;
  const raw = (document.getElementById("cfgWcProjectId")?.value || "").trim();
  const validId = raw.length >= 16 ? raw : DEFAULT_WC_PROJECT_ID;
  wcProjectIdCache = validId;
  try { localStorage.setItem("tataswap_wc_project_id", validId); } catch {}
  const cfgInput = document.getElementById("cfgWcProjectId");
  const subWc = document.getElementById("subWc");
  if (cfgInput) cfgInput.value = validId;
  if (subWc) subWc.innerText = "Scan QR or pair mobile wallet";
  const msg = document.getElementById("cfgWcSaveMsg");
  if (msg) {
    msg.classList.remove("hidden");
    setTimeout(() => msg.classList.add("hidden"), 2500);
  }
}

function copyAdminWcProjectId() {
  if (!isOwnerWalletConnected()) return;
  const val = (document.getElementById("cfgWcProjectId")?.value || wcProjectIdCache || DEFAULT_WC_PROJECT_ID).trim();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(val).catch(() => {});
  }
}

async function submitSwap() {
  const notice = document.getElementById("swapNotice");
  const provider = getEvmProvider();
  if (!provider) return connectWeb3Wallet();

  const net = NETWORKS[activeNetKey];
  const cfg = getContractConfig();

  try {
    if (!walletAddress) {
      const accs = await provider.request({ method: "eth_requestAccounts" });
      walletAddress = accs[0];
      updateWalletHeaderUi();
    }
    await ensureEvmChain(provider, net);
    const sIn = document.getElementById("swapInToken").value;
    const sOut = document.getElementById("swapOutToken").value;
    const amtIn = document.getElementById("swapAmountIn").value;
    const slip = parseFloat(document.getElementById("slippageVal").value) || 0.5;
    if (sIn === sOut) {
      notice.innerText = "Select two different tokens to swap.";
      notice.classList.remove("hidden");
      return;
    }

    const amountInWei = toWeiBigInt(amtIn, 18);
    if (amountInWei <= 0n) {
      notice.innerText = "Enter an amount greater than 0.";
      notice.classList.remove("hidden");
      return;
    }

    const isNativeIn = sIn === "NATIVE_HMX";
    const isNativeOut = sOut === "NATIVE_HMX";

    // 1. Direct 1:1 Wrap / Unwrap between Native HMX and WHMX
    if ((isNativeIn && sOut === "WHMX") || (sIn === "WHMX" && isNativeOut)) {
      const whmxAddr = await resolveWhmxForNativeAction(cfg);
      let txParams;
      if (isNativeIn) {
        const nativeHex = await rpcRequest("eth_getBalance", [walletAddress, "latest"]);
        if (BigInt(nativeHex || "0x0") < amountInWei) {
          throw new Error(`Insufficient Native ${net.symbol} balance for wrapping.`);
        }
        txParams = {
          from: walletAddress,
          to: whmxAddr,
          value: "0x" + amountInWei.toString(16),
          data: "0xd0e30db0" // deposit()
        };
      } else {
        const wBal = await fetchErc20BalanceRaw(whmxAddr, walletAddress);
        if (wBal < amountInWei) {
          throw new Error("Insufficient WHMX balance to unwrap.");
        }
        txParams = {
          from: walletAddress,
          to: whmxAddr,
          value: "0x0",
          data: "0x2e1a7d4d" + padHex32(amountInWei.toString(16)) // withdraw(uint256)
        };
      }
      notice.innerText = `Checking gas for ${isNativeIn ? "Wrap" : "Unwrap"} ${amtIn}...`;
      notice.classList.remove("hidden");
      await preflightEstimateGas(txParams, isNativeIn ? "Wrap" : "Unwrap");
      notice.innerText = `Confirm ${isNativeIn ? "Wrap HMX → WHMX" : "Unwrap WHMX → HMX"} in your wallet...`;
      const txHash = await provider.request({ method: "eth_sendTransaction", params: [txParams] });
      const expUrl = `${net.explorer}/tx/${txHash}`;
      notice.innerHTML = `<span class="text-cyan-300 font-bold">Tx sent — confirming... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      const receipt = await waitForTxReceipt(txHash);
      if (!receipt) {
        notice.innerHTML = `<span class="text-amber-300 font-bold">Pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
        return;
      }
      notice.innerHTML = `<span class="text-emerald-400 font-bold">${isNativeIn ? "Wrapped" : "Unwrapped"} Confirmed! <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      saveLocalTx({
        title: `${isNativeIn ? "Wrap" : "Unwrap"} ${amtIn} ${getTokenShortSymbol(sIn)} → ${getTokenShortSymbol(sOut)}`,
        subtitle: `${net.name} 1:1 WHMX`,
        txHash,
        explorerUrl: expUrl
      });
      await refreshBalance();
      return;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
      notice.innerHTML = isOwnerWalletConnected()
        ? `Set your deployed <strong>HIMEX Swap Router</strong> address in <button onclick="openPage('admin')" class="underline text-cyan-400 font-bold">Admin &rarr; Contracts</button> to execute on-chain swaps on ${net.name}.`
        : `Swap Router contract is not configured for ${net.name} yet.`;
      notice.classList.remove("hidden");
      return;
    }

    const tokIn = TOKENS.find(t => t.symbol === sIn);
    const tokOut = TOKENS.find(t => t.symbol === sOut);
    if (!tokIn || !tokOut) {
      notice.innerText = "Selected token metadata not found.";
      notice.classList.remove("hidden");
      return;
    }

    const validFactoryAddr = await verifyRouterFactoryOnChain(cfg.router, cfg.factory);
    let wethAddr = null;
    if (isNativeIn || isNativeOut) {
      wethAddr = await verifyRouterWethOnChain(cfg.router, cfg.whmx);
    }

    const pathInAddr = isNativeIn ? wethAddr : tokIn.address;
    const pathOutAddr = isNativeOut ? wethAddr : tokOut.address;
    if (!/^0x[a-fA-F0-9]{40}$/.test(pathInAddr) || !/^0x[a-fA-F0-9]{40}$/.test(pathOutAddr)) {
      notice.innerText = "Invalid token contract address for swap (configure WHMX in Admin -> Contracts if needed).";
      notice.classList.remove("hidden");
      return;
    }

    if (isNativeIn) {
      const nativeHex = await rpcRequest("eth_getBalance", [walletAddress, "latest"]);
      if (BigInt(nativeHex || "0x0") < amountInWei) {
        notice.innerHTML = `<span class="text-red-400">Insufficient Native ${escapeHtml(net.symbol)} balance for swap.</span>`;
        notice.classList.remove("hidden");
        return;
      }
    } else {
      const balInWei = await fetchErc20BalanceRaw(pathInAddr, walletAddress);
      if (balInWei < amountInWei) {
        notice.innerHTML = `<span class="text-red-400">Insufficient ${escapeHtml(getTokenDisplayLabel(sIn))} balance for swap.</span>`;
        notice.classList.remove("hidden");
        return;
      }
    }

    const pIn = PRICES[sIn] || tokIn.price || 1;
    const pOut = PRICES[sOut] || tokOut.price || 1;
    const estOut = (parseFloat(amtIn) || 0) * (pIn / pOut) * 0.9975 * (1 - slip / 100);
    const outDec = isNativeOut ? 18 : (tokOut.decimals || 18);
    const minOutStr = Math.max(0, estOut).toFixed(Math.min(8, outDec));
    const minOutWei = toWeiBigInt(minOutStr, outDec);
    const feeTierPpm = await resolvePoolFeeTierOnChain(validFactoryAddr, pathInAddr, pathOutAddr, 3000);

    if (!isNativeIn) {
      await ensureErc20Allowance(provider, pathInAddr, cfg.router, amountInWei, notice, getTokenDisplayLabel(sIn));
    }

    notice.innerText = `Checking route & gas for Swap ${amtIn} ${getTokenDisplayLabel(sIn)} → ${getTokenDisplayLabel(sOut)}...`;
    notice.classList.remove("hidden");

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200);
    let swapTx;
    if (isNativeIn) {
      // swapExactETHForTokens(uint256 amountOutMin, address[] path, uint24[] feeTiers, address to, uint256 deadline) -> 0xe8677b0a
      const data =
        "0xe8677b0a" +
        padHex32(minOutWei.toString(16)) +
        padHex32((5 * 32).toString(16)) +
        padHex32((8 * 32).toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", "")) +
        padHex32(deadline.toString(16)) +
        padHex32("2") +
        padHex32(pathInAddr.toLowerCase().replace("0x", "")) +
        padHex32(pathOutAddr.toLowerCase().replace("0x", "")) +
        padHex32("1") +
        padHex32(feeTierPpm.toString(16));
      swapTx = { from: walletAddress, to: cfg.router, value: "0x" + amountInWei.toString(16), data };
    } else if (isNativeOut) {
      // swapExactTokensForETH(uint256 amountIn, uint256 amountOutMin, address[] path, uint24[] feeTiers, address to, uint256 deadline) -> 0x7d342839
      const data =
        "0x7d342839" +
        padHex32(amountInWei.toString(16)) +
        padHex32(minOutWei.toString(16)) +
        padHex32((6 * 32).toString(16)) +
        padHex32((9 * 32).toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", "")) +
        padHex32(deadline.toString(16)) +
        padHex32("2") +
        padHex32(pathInAddr.toLowerCase().replace("0x", "")) +
        padHex32(pathOutAddr.toLowerCase().replace("0x", "")) +
        padHex32("1") +
        padHex32(feeTierPpm.toString(16));
      swapTx = { from: walletAddress, to: cfg.router, value: "0x0", data };
    } else {
      // swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] path, uint24[] feeTiers, address to, uint256 deadline) -> 0x93a2e9ed
      const data =
        "0x93a2e9ed" +
        padHex32(amountInWei.toString(16)) +
        padHex32(minOutWei.toString(16)) +
        padHex32((6 * 32).toString(16)) +
        padHex32((9 * 32).toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", "")) +
        padHex32(deadline.toString(16)) +
        padHex32("2") +
        padHex32(pathInAddr.toLowerCase().replace("0x", "")) +
        padHex32(pathOutAddr.toLowerCase().replace("0x", "")) +
        padHex32("1") +
        padHex32(feeTierPpm.toString(16));
      swapTx = { from: walletAddress, to: cfg.router, value: "0x0", data };
    }

    await preflightEstimateGas(swapTx, "Swap");

    notice.innerText = `Confirm Swap ${amtIn} ${getTokenDisplayLabel(sIn)} → ${getTokenDisplayLabel(sOut)} on ${net.name} in your wallet...`;
    const txHash = await provider.request({
      method: "eth_sendTransaction",
      params: [swapTx]
    });

    const expUrl = `${net.explorer}/tx/${txHash}`;
    notice.innerHTML = `<span class="text-cyan-300 font-bold">Swap sent — confirming on-chain... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
    const receipt = await waitForTxReceipt(txHash);
    if (!receipt) {
      notice.innerHTML = `<span class="text-amber-300 font-bold">Swap pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      return;
    }
    notice.innerHTML = `<span class="text-emerald-400 font-bold">Swap Confirmed! <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
    saveLocalTx({
      title: `Swap ${amtIn} ${getTokenDisplayLabel(sIn)} → ${getTokenDisplayLabel(sOut)}`,
      subtitle: `${net.name} Router Execution`,
      txHash,
      explorerUrl: expUrl
    });
    await refreshBalance();
  } catch (err) {
    notice.innerHTML = `<span class="text-red-400">Swap failed: ${escapeHtml(err.message)}</span>`;
    notice.classList.remove("hidden");
  }
}

const cpState = {
  step: 1,
  tokenA: null,
  tokenB: null,
  pickerSlot: "A",
  hookAddress: "",
  feeTier: 0.25,
  feeExpanded: true,
  priceBase: "A", // "A" => Quote B per 1 A; "B" => Quote A per 1 B
  isFullRange: true
};

function getDeployedPools() {
  try {
    return JSON.parse(localStorage.getItem("tataswap_deployed_pools") || "[]");
  } catch {
    return [];
  }
}

function saveDeployedPool(entry) {
  const list = getDeployedPools();
  list.unshift(entry);
  localStorage.setItem("tataswap_deployed_pools", JSON.stringify(list.slice(0, 50)));
}

function getCpTokenBalance(sym) {
  if (!sym) return 0;
  return getTokenBalanceForUi(sym);
}

function renderCreatePoolUi() {
  const tokA = TOKENS.find(t => t.symbol === cpState.tokenA);
  const tokB = TOKENS.find(t => t.symbol === cpState.tokenB);

  const iconA = document.getElementById("cpTokenAIcon");
  const lblA = document.getElementById("cpTokenALabel");
  if (iconA && lblA) {
    if (tokA) {
      iconA.innerText = getTokenShortSymbol(tokA.symbol).slice(0, 2);
      lblA.innerText = `${getTokenDisplayLabel(tokA.symbol)} • ${tokA.name}`;
    } else {
      iconA.innerText = "?";
      lblA.innerText = "Choose token";
    }
  }

  const btnB = document.getElementById("cpTokenBBtn");
  const iconB = document.getElementById("cpTokenBIcon");
  const lblB = document.getElementById("cpTokenBLabel");
  if (btnB && iconB && lblB) {
    if (tokB) {
      btnB.className = "w-full p-3.5 rounded-2xl bg-[#0d111a] border border-emerald-500 flex items-center justify-between text-left transition";
      iconB.classList.remove("hidden");
      iconB.innerText = getTokenShortSymbol(tokB.symbol).slice(0, 2);
      lblB.className = "text-sm font-bold text-white";
      lblB.innerText = `${getTokenDisplayLabel(tokB.symbol)} • ${tokB.name}`;
    } else {
      btnB.className = "w-full p-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-between text-left transition";
      iconB.classList.add("hidden");
      lblB.className = "text-sm font-extrabold";
      lblB.innerText = "Choose token";
    }
  }

  const hookBadge = document.getElementById("cpHookBadge");
  const hookSub = document.getElementById("cpHookSubtitle");
  const hookCard = document.getElementById("cpHookCard");
  if (hookBadge && hookSub && hookCard) {
    const hasHook = Boolean(cpState.hookAddress);
    hookBadge.classList.toggle("hidden", !hasHook);
    hookSub.innerText = hasHook ? cpState.hookAddress : "Hooks allow for advanced position customization.";
    hookSub.className = hasHook ? "text-xs text-emerald-400 font-mono truncate" : "text-xs text-gray-400 truncate";
    hookCard.className = hasHook
      ? "rounded-2xl bg-[#0b0f17] border border-emerald-500 p-4 space-y-3"
      : "rounded-2xl bg-[#0b0f17] border border-gray-800 p-4 space-y-3";
  }

  const feeSum = document.getElementById("cpFeeSummary");
  if (feeSum) feeSum.innerText = `${cpState.feeTier}% fee tier`;

  const deployed = getDeployedPools();
  document.querySelectorAll(".cp-fee-card").forEach(card => {
    const feeVal = parseFloat(card.dataset.fee);
    const selected = Math.abs(cpState.feeTier - feeVal) < 0.0001;
    const chk = card.querySelector(".cp-fee-check");
    const statusEl = card.querySelector(".cp-fee-status");
    const exists = Boolean(
      tokA && tokB && deployed.some(p =>
        p.networkKey === activeNetKey &&
        ((p.symA === tokA.symbol && p.symB === tokB.symbol) || (p.symA === tokB.symbol && p.symB === tokA.symbol)) &&
        Math.abs(Number(p.feeTier) - feeVal) < 0.0001
      )
    );
    card.className = selected
      ? "cp-fee-card text-left p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500 space-y-1.5 transition"
      : "cp-fee-card text-left p-3.5 rounded-2xl bg-[#0b0f17] border border-gray-800 hover:border-gray-600 space-y-1.5 transition";
    if (chk) {
      chk.classList.toggle("hidden", !selected);
      chk.classList.toggle("flex", selected);
    }
    if (statusEl) {
      statusEl.innerText = exists ? "Created" : "Not created";
      statusEl.className = exists ? "cp-fee-status text-[11px] text-emerald-400 pt-1 font-bold" : "cp-fee-status text-[11px] text-gray-500 pt-1";
    }
  });

  const contBtn = document.getElementById("cpContinueBtn");
  if (contBtn) {
    const valid = Boolean(tokA && tokB && tokA.symbol !== tokB.symbol);
    contBtn.disabled = !valid;
    contBtn.className = valid
      ? "w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm transition"
      : "w-full py-3.5 rounded-2xl bg-[#141b29] text-gray-500 font-extrabold text-sm cursor-not-allowed";
  }

  updateCreatePoolActionUi();
}

function openCpTokenPicker(slot) {
  cpState.pickerSlot = slot;
  const search = document.getElementById("cpTokenSearchInput");
  if (search) search.value = "";
  renderCpTokenPickerList();
  document.getElementById("cpTokenPickerModal")?.classList.remove("hidden");
}

function closeCpTokenPicker() {
  document.getElementById("cpTokenPickerModal")?.classList.add("hidden");
}

function renderCpTokenPickerList() {
  const listEl = document.getElementById("cpTokenPickerList");
  if (!listEl) return;
  const q = (document.getElementById("cpTokenSearchInput")?.value || "").trim().toLowerCase();
  const filtered = TOKENS.filter(t =>
    t.symbol.toLowerCase().includes(q) ||
    t.name.toLowerCase().includes(q) ||
    t.address.toLowerCase().includes(q)
  );
  listEl.innerHTML = filtered.map(t => {
    const addrLabel = t.address === "NATIVE"
      ? "Native Coin (WHMX Pool)"
      : (/^0x[a-fA-F0-9]{40}$/.test(t.address) ? `${t.address.slice(0, 6)}...${t.address.slice(-4)}` : "Configure in Admin");
    return `
    <button onclick="selectCpToken('${t.symbol}')" class="w-full p-3 rounded-xl bg-[#0d111a] hover:bg-[#151c2c] border border-gray-800 flex items-center justify-between text-left">
      <div class="flex items-center gap-3">
        <span class="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-extrabold flex items-center justify-center">${getTokenShortSymbol(t.symbol).slice(0, 2)}</span>
        <div>
          <div class="text-xs font-extrabold text-white">${escapeHtml(getTokenDisplayLabel(t.symbol))}</div>
          <div class="text-[11px] text-gray-400">${escapeHtml(t.name)}</div>
        </div>
      </div>
      <div class="text-right">
        <div class="text-xs font-bold text-gray-300">$${formatUsd(PRICES[t.symbol] ?? t.price)}</div>
        <div class="text-[10px] text-gray-500 font-mono">${addrLabel}</div>
      </div>
    </button>`;
  }).join("") || `<div class="text-xs text-gray-500 text-center py-4">No tokens matched. List a custom token first.</div>`;
}

function selectCpToken(symbol) {
  if (cpState.pickerSlot === "A") {
    if (cpState.tokenB === symbol) cpState.tokenB = cpState.tokenA;
    cpState.tokenA = symbol;
  } else {
    if (cpState.tokenA === symbol) cpState.tokenA = cpState.tokenB;
    cpState.tokenB = symbol;
  }
  closeCpTokenPicker();
  renderCreatePoolUi();
}

function toggleCpHookPanel() {
  document.getElementById("cpHookPanel")?.classList.toggle("hidden");
}

function selectHookPreset(addr) {
  const input = document.getElementById("cpHookInput");
  if (input) input.value = addr;
  cpState.hookAddress = addr;
  document.getElementById("cpHookPanel")?.classList.add("hidden");
  renderCreatePoolUi();
}

function applyCpHook() {
  const val = (document.getElementById("cpHookInput")?.value || "").trim();
  cpState.hookAddress = val;
  document.getElementById("cpHookPanel")?.classList.add("hidden");
  renderCreatePoolUi();
}

function clearCpHook() {
  const input = document.getElementById("cpHookInput");
  if (input) input.value = "";
  cpState.hookAddress = "";
  document.getElementById("cpHookPanel")?.classList.add("hidden");
  renderCreatePoolUi();
}

function toggleCpFeeGrid() {
  cpState.feeExpanded = !cpState.feeExpanded;
  document.getElementById("cpFeeGridWrap")?.classList.toggle("hidden", !cpState.feeExpanded);
  const btn = document.getElementById("cpFeeCollapseBtn");
  if (btn) btn.innerHTML = cpState.feeExpanded ? "Less &#9652;" : "More &#9662;";
}

function selectCpFeeTier(tier) {
  cpState.feeTier = Number(tier);
  renderCreatePoolUi();
}

function toggleCpCustomFee() {
  document.getElementById("cpCustomFeePanel")?.classList.toggle("hidden");
}

function applyCpCustomFee() {
  const val = parseFloat(document.getElementById("cpCustomFeeInput")?.value || "");
  if (!val || val <= 0 || val > 10) return alert("Enter a valid fee tier between 0.0001% and 10%.");
  cpState.feeTier = val;
  document.getElementById("cpCustomFeePanel")?.classList.add("hidden");
  renderCreatePoolUi();
}

function goToCreatePoolStep2() {
  if (!cpState.tokenA || !cpState.tokenB || cpState.tokenA === cpState.tokenB) {
    return alert("Please select two distinct tokens first.");
  }
  cpState.step = 2;
  document.getElementById("cpStep1")?.classList.add("hidden");
  document.getElementById("cpStep2")?.classList.remove("hidden");
  document.getElementById("cpStepCircle").innerText = "2";
  document.getElementById("cpStepCounter").innerText = "Step 2 of 2";
  document.getElementById("cpStepTitle").innerText = "Set initial price and deposit";

  const tokA = TOKENS.find(t => t.symbol === cpState.tokenA);
  const tokB = TOKENS.find(t => t.symbol === cpState.tokenB);
  const pA = PRICES[cpState.tokenA] ?? tokA?.price ?? 0;
  const pB = PRICES[cpState.tokenB] ?? tokB?.price ?? 0;
  const initInput = document.getElementById("cpInitialPriceInput");
  if (initInput && (!initInput.value || Number(initInput.value) === 0) && pA > 0 && pB > 0) {
    const rate = cpState.priceBase === "A" ? pA / pB : pB / pA;
    initInput.value = rate.toFixed(4);
  }
  updateCpStep2Labels();
}

function goToCreatePoolStep1() {
  cpState.step = 1;
  document.getElementById("cpStep2")?.classList.add("hidden");
  document.getElementById("cpStep1")?.classList.remove("hidden");
  document.getElementById("cpStepCircle").innerText = "1";
  document.getElementById("cpStepCounter").innerText = "Step 1 of 2";
  document.getElementById("cpStepTitle").innerText = "Select token pair and fees";
}

function updateCpStep2Labels() {
  const symA = cpState.tokenA || "POL";
  const symB = cpState.tokenB || "HMX";
  const dispA = getTokenDisplayLabel(symA);
  const dispB = getTokenDisplayLabel(symB);
  const shortA = getTokenShortSymbol(symA);
  const shortB = getTokenShortSymbol(symB);
  const baseSym = cpState.priceBase === "A" ? shortA : shortB;
  const quoteSym = cpState.priceBase === "A" ? shortB : shortA;

  const sumPair = document.getElementById("cpSummaryPair");
  const sumFee = document.getElementById("cpSummaryFee");
  const sumHook = document.getElementById("cpSummaryHook");
  if (sumPair) sumPair.innerText = `${dispA} / ${dispB}`;
  if (sumFee) sumFee.innerText = `${cpState.feeTier}%`;
  if (sumHook) sumHook.classList.toggle("hidden", !cpState.hookAddress);

  const btnA = document.getElementById("cpBaseBtnA");
  const btnB = document.getElementById("cpBaseBtnB");
  if (btnA && btnB) {
    btnA.innerText = dispA;
    btnB.innerText = dispB;
    btnA.className = cpState.priceBase === "A"
      ? "px-3 py-1 rounded-full bg-emerald-500 text-black text-xs font-extrabold"
      : "px-3 py-1 rounded-full text-gray-400 text-xs font-bold";
    btnB.className = cpState.priceBase === "B"
      ? "px-3 py-1 rounded-full bg-emerald-500 text-black text-xs font-extrabold"
      : "px-3 py-1 rounded-full text-gray-400 text-xs font-bold";
  }

  const cap = document.getElementById("cpInitialPriceCaption");
  if (cap) cap.innerText = `${quoteSym} = 1 ${baseSym}`;
  const minUnit = document.getElementById("cpMinUnitLabel");
  const maxUnit = document.getElementById("cpMaxUnitLabel");
  if (minUnit) minUnit.innerText = `${quoteSym} per ${baseSym}`;
  if (maxUnit) maxUnit.innerText = `${quoteSym} per ${baseSym}`;

  const pA = PRICES[symA] || 0;
  const pB = PRICES[symB] || 0;
  const useMktBtn = document.getElementById("cpUseMarketBtn");
  const warnText = document.getElementById("cpMarketWarningText");
  if (pA > 0 && pB > 0) {
    const liveRate = cpState.priceBase === "A" ? pA / pB : pB / pA;
    if (useMktBtn) useMktBtn.classList.remove("hidden");
    if (warnText) warnText.innerText = `Live market reference: 1 ${baseSym} ≈ ${liveRate.toFixed(4)} ${quoteSym}. Please do your own research before creating a pool.`;
  } else {
    if (useMktBtn) useMktBtn.classList.add("hidden");
    if (warnText) warnText.innerText = "Market price not found. Please do your own research to avoid loss of funds.";
  }

  document.getElementById("cpDepositIconA").innerText = shortA.slice(0, 2);
  document.getElementById("cpDepositSymA").innerText = dispA;
  document.getElementById("cpDepositIconB").innerText = shortB.slice(0, 2);
  document.getElementById("cpDepositSymB").innerText = dispB;
  document.getElementById("cpBalA").innerText = `${getCpTokenBalance(symA).toFixed(4)} ${shortA}`;
  document.getElementById("cpBalB").innerText = `${getCpTokenBalance(symB).toFixed(4)} ${shortB}`;
  updateCreatePoolActionUi();
}

function setCpPriceBase(slot) {
  cpState.priceBase = slot;
  updateCpStep2Labels();
}

function applyCpMarketRate() {
  const symA = cpState.tokenA || "POL";
  const symB = cpState.tokenB || "HMX";
  const pA = PRICES[symA] || 0;
  const pB = PRICES[symB] || 0;
  if (pA > 0 && pB > 0) {
    const liveRate = cpState.priceBase === "A" ? pA / pB : pB / pA;
    document.getElementById("cpInitialPriceInput").value = liveRate.toFixed(4);
    onCpAmountAChange();
  }
}

function onCpInitialPriceChange() {
  onCpAmountAChange();
}

function setCpPriceRangeMode(isFull) {
  cpState.isFullRange = isFull;
  const fullBtn = document.getElementById("cpRangeFullBtn");
  const customBtn = document.getElementById("cpRangeCustomBtn");
  const grid = document.getElementById("cpCustomRangeGrid");
  const desc = document.getElementById("cpRangeDesc");

  if (fullBtn && customBtn) {
    fullBtn.className = isFull ? "py-2 rounded-full bg-[#141b29] text-white text-xs font-bold transition" : "py-2 rounded-full text-gray-400 text-xs font-bold transition";
    customBtn.className = !isFull ? "py-2 rounded-full bg-[#141b29] text-white text-xs font-bold transition" : "py-2 rounded-full text-gray-400 text-xs font-bold transition";
  }
  if (grid) grid.classList.toggle("hidden", isFull);
  if (desc) {
    desc.innerText = isFull
      ? "Setting full range liquidity when creating a pool ensures continuous market participation across all possible prices, offering simplicity but with potential for higher impermanent loss."
      : "Custom range concentrates liquidity between your chosen Min and Max prices for higher capital efficiency.";
  }
}

function stepCpBound(which, dir) {
  const baseRate = parseFloat(document.getElementById("cpInitialPriceInput")?.value) || 1;
  if (which === "min") {
    const el = document.getElementById("cpMinPriceInput");
    const cur = parseFloat(el.value) || 0;
    const next = dir > 0 ? (cur <= 0 ? baseRate * 0.5 : cur * 1.1) : Math.max(0, cur * 0.9);
    el.value = next.toFixed(4);
  } else {
    const el = document.getElementById("cpMaxPriceInput");
    const cur = parseFloat(el.value);
    const seed = isNaN(cur) ? baseRate * 1.5 : cur;
    const next = dir > 0 ? seed * 1.1 : Math.max(0.0001, seed * 0.9);
    el.value = next.toFixed(4);
  }
}

function onCpAmountAChange() {
  const amtA = parseFloat(document.getElementById("cpAmtAInput")?.value || "0");
  const rate = parseFloat(document.getElementById("cpInitialPriceInput")?.value || "0");
  if (amtA > 0 && rate > 0) {
    const amtB = cpState.priceBase === "A" ? amtA * rate : amtA / rate;
    const elB = document.getElementById("cpAmtBInput");
    if (elB) elB.value = amtB.toFixed(4);
  }
}

function setCpDepositPct(slot, pct) {
  const sym = slot === "A" ? cpState.tokenA : cpState.tokenB;
  const bal = getCpTokenBalance(sym);
  const val = (bal * pct) / 100;
  if (slot === "A") {
    document.getElementById("cpAmtAInput").value = val > 0 ? val.toFixed(4) : "0";
    onCpAmountAChange();
  } else {
    document.getElementById("cpAmtBInput").value = val > 0 ? val.toFixed(4) : "0";
  }
}

function updateCreatePoolActionUi() {
  const btn = document.getElementById("cpSubmitBtn");
  if (!btn) return;
  if (walletAddress) {
    btn.innerText = "Create Pool & Deposit";
  } else {
    btn.innerText = "Connect Wallet";
  }
}

function handleCpPrimaryAction() {
  if (!walletAddress) return openWalletModal();
  submitCreatePool();
}

let publicOnChainPoolsCache = { key: "", ts: 0, pools: [] };
let publicPoolsScanPromise = null;

async function scanPublicOnChainPools(force = false) {
  const cfg = getContractConfig();
  const factories = getCandidateFactoriesForScan(cfg.factory);
  if (factories.length === 0) return [];
  const cacheKey = `${activeNetKey}:${factories.join(",").toLowerCase()}`;
  if (!force && publicOnChainPoolsCache.key === cacheKey && Date.now() - publicOnChainPoolsCache.ts < 15000) {
    renderOnChainPools();
    return publicOnChainPoolsCache.pools;
  }
  if (!force && publicPoolsScanPromise) return publicPoolsScanPromise;

  publicPoolsScanPromise = (async () => {
    try {
      const factoryPoolArrays = await Promise.all(
        factories.map(async (fac) => {
          const lenHex = await rpcRequest("eth_call", [{ to: fac, data: "0xefde4e64" }, "latest"]).catch(() => "0x0");
          const totalPools = Math.min(Number(BigInt(lenHex && lenHex !== "0x" ? lenHex : "0x0")), 50);
          if (!totalPools || totalPools <= 0) return [];
          return Promise.all(
            Array.from({ length: totalPools }, (_, idx) => idx).map(async (i) => {
              const data = "0x41d1de97" + padHex32(i.toString(16));
              const hex = await rpcRequest("eth_call", [{ to: fac, data }, "latest"]).catch(() => "0x");
              const poolAddr = hex && hex.length >= 66 ? ("0x" + hex.slice(-40)) : "";
              return poolAddr ? { poolAddr, factoryAddr: fac } : null;
            })
          );
        })
      );
      const poolMap = new Map();
      for (const arr of factoryPoolArrays) {
        for (const item of arr) {
          if (!item || !item.poolAddr || /^0x0{40}$/i.test(item.poolAddr)) continue;
          const low = item.poolAddr.toLowerCase();
          if (!poolMap.has(low)) poolMap.set(low, item);
        }
      }
      if (activeNetKey === "himex") {
        for (const p of KNOWN_HIMEX_POOL_FALLBACKS) {
          const clean = String(p || "").trim();
          const low = clean.toLowerCase();
          if (/^0x[a-f0-9]{40}$/.test(low) && !/^0x0{40}$/.test(low) && !poolMap.has(low)) {
            poolMap.set(low, { poolAddr: clean, factoryAddr: cfg.factory });
          }
        }
      }

      const net = NETWORKS[activeNetKey];
      const scanned = (await Promise.all(
        Array.from(poolMap.values()).map(async ({ poolAddr, factoryAddr }) => {
          const [resHex, t0Hex, t1Hex, feeHex, symHex] = await Promise.all([
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x0902f1ac" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x0dfe1681" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0xd21220a7" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x72f5d98a" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x95d89b41" }, "latest"]).catch(() => "0x")
          ]);
          const token0 = t0Hex && t0Hex.length >= 66 ? ("0x" + t0Hex.slice(-40)) : "";
          const token1 = t1Hex && t1Hex.length >= 66 ? ("0x" + t1Hex.slice(-40)) : "";
          if (!token0 || !token1) return null;
          const cleanRes = (resHex || "0x").replace(/^0x/, "");
          const reserve0 = cleanRes.length >= 64 ? BigInt("0x" + cleanRes.slice(0, 64)) : 0n;
          const reserve1 = cleanRes.length >= 128 ? BigInt("0x" + cleanRes.slice(64, 128)) : 0n;
          const feeTierPpm = feeHex && feeHex !== "0x" ? (Number(BigInt(feeHex)) || 3000) : 3000;
          const hasModernLp = Boolean(symHex && symHex !== "0x" && decodeStr(symHex));
          const [meta0, meta1] = await Promise.all([resolvePoolTokenMeta(token0), resolvePoolTokenMeta(token1)]);
          return {
            networkKey: activeNetKey,
            poolAddr,
            factoryAddr,
            token0,
            token1,
            symA: meta0.shortSym,
            symB: meta1.shortSym,
            feeTier: Number((feeTierPpm / 10000).toFixed(4)),
            amountA: formatWeiToDecimal(reserve0, meta0.decimals, 2),
            amountB: formatWeiToDecimal(reserve1, meta1.decimals, 2),
            isFullRange: true,
            txHash: poolAddr,
            explorerUrl: `${net?.explorer || "https://explorerhimex.duckdns.org"}/address/${poolAddr}`,
            isOnChain: true,
            hasModernLp,
            isLegacyPool: !hasModernLp
          };
        })
      )).filter(Boolean);

      publicOnChainPoolsCache = { key: cacheKey, ts: Date.now(), pools: scanned };
      renderOnChainPools();
      return scanned;
    } catch (e) {
      console.warn("Public pools scan error:", e);
      return [];
    } finally {
      publicPoolsScanPromise = null;
    }
  })();
  return publicPoolsScanPromise;
}

function renderOnChainPools() {
  const net = NETWORKS[activeNetKey];
  const sub = document.getElementById("cpPoolsNetSubtitle");
  if (sub && net) sub.innerText = `Real reserves synced from ${net.name}`;
  const listEl = document.getElementById("cpOnChainPoolsList");
  if (!listEl) return;

  const liveOnChain = (publicOnChainPoolsCache.pools || []).filter(p => p.networkKey === activeNetKey);
  const localPools = getDeployedPools().filter(p => p.networkKey === activeNetKey);
  const seen = new Set(liveOnChain.map(p => (p.poolAddr || "").toLowerCase()));
  const netPools = [...liveOnChain, ...localPools.filter(p => !p.poolAddr || !seen.has(String(p.poolAddr).toLowerCase()))];

  if (netPools.length === 0) {
    listEl.className = "text-xs text-gray-400 text-center py-4 leading-relaxed";
    listEl.innerText = "No pools deployed on this network yet. No simulated liquidity is displayed—create the first trading pair to seed real reserves.";
    return;
  }

  listEl.className = "space-y-2.5";
  listEl.innerHTML = netPools.map(p => {
    const labelA = escapeHtml(p.symA || "TokenA");
    const labelB = escapeHtml(p.symB || "TokenB");
    const shortId = escapeHtml(p.poolAddr || p.txHash || "");
    const statusBadge = p.isOnChain
      ? (p.isLegacyPool
        ? ' <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px] text-amber-300">Legacy (Withdraw Locked)</span>'
        : ' <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] text-emerald-300">V2 Withdrawable</span>')
      : "";
    const actionBtns = p.token0 && p.token1 ? `
      <div class="flex gap-1.5 mt-1.5">
        <button type="button" onclick="selectLiquidityPosition('${escapeHtml(p.token0)}', '${escapeHtml(p.token1)}', ${Math.round((Number(p.feeTier) || 0.3) * 10000)}, 'add-liq', '${escapeHtml(p.poolAddr || "")}')" class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">+ Add New</button>
        <button type="button" onclick="selectLiquidityPosition('${escapeHtml(p.token0)}', '${escapeHtml(p.token1)}', ${Math.round((Number(p.feeTier) || 0.3) * 10000)}, 'remove-liq', '${escapeHtml(p.poolAddr || "")}')" class="px-2 py-0.5 rounded ${p.isLegacyPool ? "bg-amber-500/20 text-amber-300" : "bg-red-600/20 text-red-300"} text-[10px] font-bold">${p.isLegacyPool ? "Inspect" : "Withdraw"}</button>
      </div>` : "";
    return `
    <div class="p-3.5 rounded-xl bg-[#0d111a] border border-gray-800 flex items-center justify-between gap-2">
      <div>
        <div class="text-sm font-extrabold text-white">${labelA} / ${labelB} <span class="ml-1 px-1.5 py-0.5 rounded bg-[#141b29] text-[10px] text-gray-300">${p.feeTier}%</span>${p.hookAddress ? ' <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] text-emerald-400">Hooked</span>' : ""}${p.isOnChain ? ' <span class="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[10px] text-cyan-300">Live RPC</span>' : ""}${statusBadge}</div>
        <div class="text-[11px] text-gray-400">${p.isFullRange ? "Full range" : `Range ${p.minPrice || "0"} – ${p.maxPrice || "∞"}`} • Reserves: ${escapeHtml(String(p.amountA))} ${labelA} + ${escapeHtml(String(p.amountB))} ${labelB}</div>
        ${actionBtns}
      </div>
      <a href="${escapeHtml(p.explorerUrl || "#")}" target="_blank" rel="noopener" class="text-xs font-mono text-emerald-400 hover:underline shrink-0">${shortId.slice(0, 8)}... &nearr;</a>
    </div>
  `;
  }).join("");
}

function refreshOnChainPools() {
  renderOnChainPools();
  scanPublicOnChainPools(true).catch(() => {});
  renderCreatePoolUi();
}

async function submitCreatePool() {
  const notice = document.getElementById("createPoolNotice");
  if (!walletAddress) return openWalletModal();
  const provider = getEvmProvider();
  if (!provider) {
    if (notice) {
      notice.innerHTML = `<span class="text-yellow-300">Mobile Browser detected — tap <b>Connect Wallet</b> &rarr; open in <b>MetaMask / Trust Wallet</b> to broadcast pool creation on-chain.</span>`;
      notice.classList.remove("hidden");
    }
    return openWalletModal();
  }
  const cfg = getContractConfig();
  if (!/^0x[a-fA-F0-9]{40}$/.test(cfg.factory)) {
    if (notice) {
      notice.innerHTML = `<span class="text-yellow-300">Configure your deployed <b>HIMEX Swap Factory</b> contract address in the <b>Admin</b> tab first.</span>`;
      notice.classList.remove("hidden");
    }
    return;
  }
  const symA = cpState.tokenA || "NATIVE_HMX";
  const symB = cpState.tokenB || "USDT";
  const tokA = TOKENS.find((t) => t.symbol === symA);
  const tokB = TOKENS.find((t) => t.symbol === symB);
  if (symA === symB || (symA === "NATIVE_HMX" && symB === "WHMX") || (symA === "WHMX" && symB === "NATIVE_HMX")) {
    if (notice) {
      notice.innerHTML = `<span class="text-amber-300">Select two distinct tokens (Native HMX wraps 1:1 into WHMX automatically).</span>`;
      notice.classList.remove("hidden");
    }
    return;
  }
  const amountA = (document.getElementById("cpAmtAInput")?.value || "0").trim();
  const amountB = (document.getElementById("cpAmtBInput")?.value || "0").trim();
  const numA = Number(amountA) || 0;
  const numB = Number(amountB) || 0;
  if ((numA > 0 && numB <= 0) || (numB > 0 && numA <= 0)) {
    if (notice) {
      notice.innerHTML = `<span class="text-amber-300">Enter positive amounts for both Token A and Token B to deposit initial liquidity (or set both to 0 to create an empty pool).</span>`;
      notice.classList.remove("hidden");
    }
    return;
  }

  try {
    const net = NETWORKS[activeNetKey];
    await ensureEvmChain(provider, net);
    const validFactoryAddr = /^0x[a-fA-F0-9]{40}$/.test(cfg.router)
      ? await verifyRouterFactoryOnChain(cfg.router, cfg.factory).catch(() => cfg.factory)
      : cfg.factory;
    let addrA = tokA?.address || "";
    let addrB = tokB?.address || "";
    if (symA === "NATIVE_HMX") addrA = await resolveWhmxForNativeAction(cfg);
    if (symB === "NATIVE_HMX") addrB = await resolveWhmxForNativeAction(cfg);
    if (!/^0x[a-fA-F0-9]{40}$/.test(addrA) || !/^0x[a-fA-F0-9]{40}$/.test(addrB)) {
      throw new Error("Select two valid EVM tokens (or configure WHMX.sol in Admin -> Contracts).");
    }
    if (addrA.toLowerCase() === addrB.toLowerCase()) {
      throw new Error("Select two distinct token contract addresses.");
    }
    if (!(await hasContractCodeCached(addrA))) {
      throw new Error(`${getTokenDisplayLabel(symA)} (${addrA.slice(0, 8)}...) has no contract bytecode on ${net.name}.`);
    }
    if (!(await hasContractCodeCached(addrB))) {
      throw new Error(`${getTokenDisplayLabel(symB)} (${addrB.slice(0, 8)}...) has no contract bytecode on ${net.name}.`);
    }

    const feeTierPpm = Math.max(1, Math.min(100000, Math.round((Number(cpState.feeTier) || 0.25) * 10000)));
    const getPoolData =
      "0x1698ee82" +
      padHex32(addrA.toLowerCase().replace("0x", "")) +
      padHex32(addrB.toLowerCase().replace("0x", "")) +
      padHex32(feeTierPpm.toString(16));
    const existingHex = await rpcRequest("eth_call", [{ to: validFactoryAddr, data: getPoolData }, "latest"]).catch(() => "0x");
    const existingPoolAddr = existingHex && existingHex.length >= 66 ? ("0x" + existingHex.slice(-40)) : "";
    const poolAlreadyExists = Boolean(existingPoolAddr && !/^0x0{40}$/i.test(existingPoolAddr));

    if (poolAlreadyExists && (numA <= 0 || numB <= 0)) {
      if (notice) {
        notice.innerHTML = `<span class="text-amber-300 font-bold">Pool already exists on-chain at <span class="font-mono">${escapeHtml(existingPoolAddr)}</span>. Enter Token A &amp; B deposit amounts above to add liquidity to it.</span>`;
        notice.classList.remove("hidden");
      }
      return;
    }

    let finalTxHash = "";
    let createdPoolNow = false;
    if (!poolAlreadyExists) {
      // Factory.createPool(address tokenA, address tokenB, uint24 feeTier) -> 0xa1671295
      const data =
        "0xa1671295" +
        padHex32(addrA.toLowerCase().replace("0x", "")) +
        padHex32(addrB.toLowerCase().replace("0x", "")) +
        padHex32(feeTierPpm.toString(16));
      const createTx = { from: walletAddress, to: validFactoryAddr, value: "0x0", data };
      await preflightEstimateGas(createTx, "Create Pool");
      const txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [createTx]
      });
      finalTxHash = txHash;
      const expUrl = `${net.explorer}/tx/${txHash}`;
      if (notice) {
        notice.innerHTML = `<span class="text-cyan-300 font-bold">1/2 Pool Tx Sent — confirming... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
        notice.classList.remove("hidden");
      }
      const receipt = await waitForTxReceipt(txHash);
      if (!receipt) {
        if (notice) {
          notice.innerHTML = `<span class="text-amber-300 font-bold">Pool Tx pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
        }
        return;
      }
      createdPoolNow = true;
      saveDeployedPool({
        networkKey: activeNetKey,
        symA,
        symB,
        feeTier: cpState.feeTier,
        hookAddress: cpState.hookAddress || null,
        isFullRange: cpState.isFullRange,
        minPrice: document.getElementById("cpMinPriceInput")?.value || "0.0",
        maxPrice: document.getElementById("cpMaxPriceInput")?.value || "∞",
        amountA,
        amountB,
        txHash,
        explorerUrl: expUrl
      });
      saveLocalTx({
        title: `Create Pool ${getTokenDisplayLabel(symA)}/${getTokenDisplayLabel(symB)} (${cpState.feeTier}%)`,
        subtitle: `${net.name} Mainnet${cpState.hookAddress ? " • Hooked" : ""}`,
        txHash,
        explorerUrl: expUrl
      });
    }

    // Step 2: Deposit initial liquidity if positive amounts were specified
    if (numA > 0 && numB > 0 && /^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
      try {
        const isNativeA = symA === "NATIVE_HMX";
        const isNativeB = symB === "NATIVE_HMX";
        const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200);
        let liqTx;

        if (isNativeA || isNativeB) {
          const wethAddr = await verifyRouterWethOnChain(cfg.router, cfg.whmx);
          const ercTok = isNativeA ? tokB : tokA;
          const ercSym = isNativeA ? symB : symA;
          const ercAmtStr = isNativeA ? amountB : amountA;
          const nativeAmtStr = isNativeA ? amountA : amountB;
          const ercAmtWei = toWeiBigInt(ercAmtStr, ercTok?.decimals || 18);
          const nativeAmtWei = toWeiBigInt(nativeAmtStr, 18);

          const [nativeBalHex, ercBalWei] = await Promise.all([
            rpcRequest("eth_getBalance", [walletAddress, "latest"]),
            fetchErc20BalanceRaw(ercTok.address, walletAddress)
          ]);
          if (BigInt(nativeBalHex || "0x0") < nativeAmtWei) {
            throw new Error(`Insufficient Native ${net.symbol} balance for initial deposit.`);
          }
          if (ercBalWei < ercAmtWei) {
            throw new Error(`Insufficient ${getTokenDisplayLabel(ercSym)} balance for initial deposit.`);
          }
          if (notice) {
            notice.innerHTML = `<span class="text-cyan-300 font-bold">${createdPoolNow ? "2/2 " : ""}Checking allowance &amp; gas to deposit initial liquidity...</span>`;
            notice.classList.remove("hidden");
          }
          await ensureErc20Allowance(provider, ercTok.address, cfg.router, ercAmtWei, notice, getTokenDisplayLabel(ercSym));
          const ercMinWei = (ercAmtWei * 99n) / 100n;
          const nativeMinWei = (nativeAmtWei * 99n) / 100n;
          const addEthData =
            "0xf0b54b09" +
            padHex32(ercTok.address.toLowerCase().replace("0x", "")) +
            padHex32(feeTierPpm.toString(16)) +
            padHex32(ercAmtWei.toString(16)) +
            padHex32(ercMinWei.toString(16)) +
            padHex32(nativeMinWei.toString(16)) +
            padHex32(walletAddress.toLowerCase().replace("0x", "")) +
            padHex32(deadline.toString(16));
          void wethAddr;
          liqTx = { from: walletAddress, to: cfg.router, value: "0x" + nativeAmtWei.toString(16), data: addEthData };
        } else {
          const amtAWei = toWeiBigInt(amountA, tokA?.decimals || 18);
          const amtBWei = toWeiBigInt(amountB, tokB?.decimals || 18);
          const [balAWei, balBWei] = await Promise.all([
            fetchErc20BalanceRaw(addrA, walletAddress),
            fetchErc20BalanceRaw(addrB, walletAddress)
          ]);
          if (balAWei < amtAWei) throw new Error(`Insufficient ${getTokenDisplayLabel(symA)} balance.`);
          if (balBWei < amtBWei) throw new Error(`Insufficient ${getTokenDisplayLabel(symB)} balance.`);
          if (notice) {
            notice.innerHTML = `<span class="text-cyan-300 font-bold">${createdPoolNow ? "2/2 " : ""}Approving tokens for initial liquidity deposit...</span>`;
            notice.classList.remove("hidden");
          }
          await ensureErc20Allowance(provider, addrA, cfg.router, amtAWei, notice, getTokenDisplayLabel(symA));
          await ensureErc20Allowance(provider, addrB, cfg.router, amtBWei, notice, getTokenDisplayLabel(symB));
          const amtAMin = (amtAWei * 99n) / 100n;
          const amtBMin = (amtBWei * 99n) / 100n;
          const addData =
            "0x4a60791e" +
            padHex32(addrA.toLowerCase().replace("0x", "")) +
            padHex32(addrB.toLowerCase().replace("0x", "")) +
            padHex32(feeTierPpm.toString(16)) +
            padHex32(amtAWei.toString(16)) +
            padHex32(amtBWei.toString(16)) +
            padHex32(amtAMin.toString(16)) +
            padHex32(amtBMin.toString(16)) +
            padHex32(walletAddress.toLowerCase().replace("0x", "")) +
            padHex32(deadline.toString(16));
          liqTx = { from: walletAddress, to: cfg.router, value: "0x0", data: addData };
        }

        await preflightEstimateGas(liqTx, "Initial Liquidity Deposit");
        const depHash = await provider.request({ method: "eth_sendTransaction", params: [liqTx] });
        finalTxHash = depHash;
        const depExpUrl = `${net.explorer}/tx/${depHash}`;
        if (notice) {
          notice.innerHTML = `<span class="text-cyan-300 font-bold">Deposit Tx Sent — confirming... <a href="${depExpUrl}" target="_blank" class="underline">${depHash.slice(0, 12)}...</a></span>`;
          notice.classList.remove("hidden");
        }
        const depReceipt = await waitForTxReceipt(depHash);
        if (depReceipt) {
          saveLocalTx({
            title: `Add Initial Liquidity ${amountA} ${getTokenDisplayLabel(symA)} + ${amountB} ${getTokenDisplayLabel(symB)}`,
            subtitle: `${net.name} • ${cpState.feeTier}% Pool`,
            txHash: depHash,
            explorerUrl: depExpUrl
          });
        }
      } catch (depErr) {
        if (createdPoolNow) {
          renderOnChainPools();
          renderCreatePoolUi();
          if (notice) {
            notice.innerHTML = `<span class="text-amber-300 font-bold">Pool Created On-Chain! Initial deposit skipped/failed: ${escapeHtml(depErr.message)}. You can add liquidity in the Add Liquidity tab.</span>`;
            notice.classList.remove("hidden");
          }
          return;
        }
        throw depErr;
      }
    }

    const finalExpUrl = `${net.explorer}/tx/${finalTxHash}`;
    if (notice) {
      notice.innerHTML = `<span class="text-emerald-400 font-bold">${createdPoolNow ? "Pool Created &amp; Liquidity Deposited" : "Liquidity Deposited"} On-Chain! <a href="${finalExpUrl}" target="_blank" class="underline">${finalTxHash.slice(0, 12)}...</a></span>`;
      notice.classList.remove("hidden");
    }
    renderOnChainPools();
    renderCreatePoolUi();
    await refreshBalance();
    await scanOnChainUserLiquidityPositions(true);
  } catch (err) {
    if (notice) {
      notice.innerHTML = `<span class="text-red-400">Create pool failed: ${escapeHtml(err.message)}</span>`;
      notice.classList.remove("hidden");
    }
  }
}

async function submitAddLiquidity() {
  const notice = document.getElementById("addLiqNotice");
  const provider = getEvmProvider();
  if (!provider) return connectWeb3Wallet();
  const net = NETWORKS[activeNetKey];
  const cfg = getContractConfig();
  if (!/^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
    if (notice) {
      notice.innerHTML = isOwnerWalletConnected()
        ? `Set your deployed <strong>HIMEX Swap Router</strong> address in <button onclick="openPage('admin')" class="underline text-cyan-400 font-bold">Admin &rarr; Contracts</button> to add liquidity on ${net.name}.`
        : `Liquidity router contract is not configured for ${net.name} yet.`;
      notice.classList.remove("hidden");
    }
    return;
  }

  const symA = document.getElementById("addLiqTokenA")?.value || "NATIVE_HMX";
  const symB = document.getElementById("addLiqTokenB")?.value || "USDT";
  const amtA = document.getElementById("addLiqAmtA")?.value || "0";
  const amtB = document.getElementById("addLiqAmtB")?.value || "0";
  const feePct = parseFloat(document.getElementById("addLiqFeeTier")?.value || "0.3") || 0.3;
  if (symA === symB || Number(amtA) <= 0 || Number(amtB) <= 0) {
    if (notice) {
      notice.innerText = "Select two distinct tokens and enter positive Token A & Token B amounts.";
      notice.classList.remove("hidden");
    }
    return;
  }
  if ((symA === "NATIVE_HMX" && symB === "WHMX") || (symA === "WHMX" && symB === "NATIVE_HMX")) {
    if (notice) {
      notice.innerText = "Native HMX wraps 1:1 into WHMX automatically. Pair Native HMX with USDT or another token.";
      notice.classList.remove("hidden");
    }
    return;
  }

  const isNativeA = symA === "NATIVE_HMX";
  const isNativeB = symB === "NATIVE_HMX";
  const tokA = TOKENS.find(t => t.symbol === symA);
  const tokB = TOKENS.find(t => t.symbol === symB);
  if (!tokA || !tokB) {
    if (notice) {
      notice.innerText = "Token configuration missing.";
      notice.classList.remove("hidden");
    }
    return;
  }

  try {
    if (!walletAddress) {
      const accs = await provider.request({ method: "eth_requestAccounts" });
      walletAddress = accs[0];
      updateWalletHeaderUi();
    }
    await ensureEvmChain(provider, net);

    const validFactoryAddr = await verifyRouterFactoryOnChain(cfg.router, cfg.factory);
    const selectedFeePpm = Math.max(1, Math.min(100000, Math.round(feePct * 10000)));
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200);

    let liqTx;
    if (isNativeA || isNativeB) {
      const wethAddr = await verifyRouterWethOnChain(cfg.router, cfg.whmx);
      const ercTok = isNativeA ? tokB : tokA;
      const ercSym = isNativeA ? symB : symA;
      const ercAmtStr = isNativeA ? amtB : amtA;
      const nativeAmtStr = isNativeA ? amtA : amtB;

      if (!/^0x[a-fA-F0-9]{40}$/.test(ercTok.address)) {
        throw new Error(`Invalid ERC-20 contract address for ${getTokenDisplayLabel(ercSym)}.`);
      }
      if (!(await hasContractCodeCached(ercTok.address))) {
        throw new Error(`${getTokenDisplayLabel(ercSym)} (${ercTok.address.slice(0, 8)}...) is not deployed on ${net.name}. Deploy/import its 0x... contract on ${net.name} first.`);
      }

      const ercAmtWei = toWeiBigInt(ercAmtStr, ercTok.decimals || 18);
      const nativeAmtWei = toWeiBigInt(nativeAmtStr, 18);
      const [nativeBalHex, ercBalWei] = await Promise.all([
        rpcRequest("eth_getBalance", [walletAddress, "latest"]),
        fetchErc20BalanceRaw(ercTok.address, walletAddress)
      ]);
      if (BigInt(nativeBalHex || "0x0") < nativeAmtWei) {
        throw new Error(`Insufficient Native ${net.symbol} balance for liquidity deposit.`);
      }
      if (ercBalWei < ercAmtWei) {
        throw new Error(`Insufficient ${getTokenDisplayLabel(ercSym)} balance for liquidity deposit.`);
      }

      const ercMinWei = (ercAmtWei * 99n) / 100n;
      const nativeMinWei = (nativeAmtWei * 99n) / 100n;
      const feeTierPpm = await resolvePoolFeeTierOnChain(validFactoryAddr, ercTok.address, wethAddr, selectedFeePpm);

      await ensureErc20Allowance(provider, ercTok.address, cfg.router, ercAmtWei, notice, getTokenDisplayLabel(ercSym));

      if (notice) {
        notice.innerText = `Checking Router & gas before confirming Native Liquidity (${amtA} ${getTokenDisplayLabel(symA)} + ${amtB} ${getTokenDisplayLabel(symB)})...`;
        notice.classList.remove("hidden");
      }

      // Router.addLiquidityETH(address token, uint24 feeTier, uint256 amountTokenDesired, uint256 amountTokenMin, uint256 amountETHMin, address to, uint256 deadline) -> 0xf0b54b09
      const data =
        "0xf0b54b09" +
        padHex32(ercTok.address.toLowerCase().replace("0x", "")) +
        padHex32(feeTierPpm.toString(16)) +
        padHex32(ercAmtWei.toString(16)) +
        padHex32(ercMinWei.toString(16)) +
        padHex32(nativeMinWei.toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", "")) +
        padHex32(deadline.toString(16));

      liqTx = { from: walletAddress, to: cfg.router, value: "0x" + nativeAmtWei.toString(16), data };
    } else {
      if (!/^0x[a-fA-F0-9]{40}$/.test(tokA.address) || !/^0x[a-fA-F0-9]{40}$/.test(tokB.address)) {
        throw new Error("Invalid token contract address (set WHMX.sol in Admin -> Contracts if using WHMX).");
      }
      if (!(await hasContractCodeCached(tokA.address))) {
        throw new Error(`${getTokenDisplayLabel(symA)} (${tokA.address.slice(0, 8)}...) is not deployed on ${net.name}. Import a deployed 0x... address above.`);
      }
      if (!(await hasContractCodeCached(tokB.address))) {
        throw new Error(`${getTokenDisplayLabel(symB)} (${tokB.address.slice(0, 8)}...) is not deployed on ${net.name}. Import a deployed 0x... address above.`);
      }

      const amtAWei = toWeiBigInt(amtA, tokA.decimals || 18);
      const amtBWei = toWeiBigInt(amtB, tokB.decimals || 18);
      const [balAWei, balBWei] = await Promise.all([
        fetchErc20BalanceRaw(tokA.address, walletAddress),
        fetchErc20BalanceRaw(tokB.address, walletAddress)
      ]);
      if (balAWei < amtAWei) {
        throw new Error(`Insufficient ${getTokenDisplayLabel(symA)} balance for this amount.`);
      }
      if (balBWei < amtBWei) {
        throw new Error(`Insufficient ${getTokenDisplayLabel(symB)} balance for this amount.`);
      }

      const amtAMin = (amtAWei * 99n) / 100n;
      const amtBMin = (amtBWei * 99n) / 100n;
      const feeTierPpm = await resolvePoolFeeTierOnChain(validFactoryAddr, tokA.address, tokB.address, selectedFeePpm);

      await ensureErc20Allowance(provider, tokA.address, cfg.router, amtAWei, notice, getTokenDisplayLabel(symA));
      await ensureErc20Allowance(provider, tokB.address, cfg.router, amtBWei, notice, getTokenDisplayLabel(symB));

      if (notice) {
        notice.innerText = `Checking Router & gas before confirming Add Liquidity (${amtA} ${symA} + ${amtB} ${symB})...`;
        notice.classList.remove("hidden");
      }

      // Router.addLiquidity(address,address,uint24,uint256,uint256,uint256,uint256,address,uint256) -> 0x4a60791e
      const data =
        "0x4a60791e" +
        padHex32(tokA.address.toLowerCase().replace("0x", "")) +
        padHex32(tokB.address.toLowerCase().replace("0x", "")) +
        padHex32(feeTierPpm.toString(16)) +
        padHex32(amtAWei.toString(16)) +
        padHex32(amtBWei.toString(16)) +
        padHex32(amtAMin.toString(16)) +
        padHex32(amtBMin.toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", "")) +
        padHex32(deadline.toString(16));

      liqTx = { from: walletAddress, to: cfg.router, value: "0x0", data };
    }

    await preflightEstimateGas(liqTx, "Add Liquidity");

    if (notice) {
      notice.innerText = `Confirm Add Liquidity (${amtA} ${getTokenDisplayLabel(symA)} + ${amtB} ${getTokenDisplayLabel(symB)}) in your wallet...`;
    }

    const txHash = await provider.request({
      method: "eth_sendTransaction",
      params: [liqTx]
    });
    const expUrl = `${net.explorer}/tx/${txHash}`;
    if (notice) {
      notice.innerHTML = `<span class="text-cyan-300 font-bold">Tx Sent — confirming on-chain... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      notice.classList.remove("hidden");
    }
    const receipt = await waitForTxReceipt(txHash);
    if (!receipt) {
      if (notice) {
        notice.innerHTML = `<span class="text-amber-300 font-bold">Pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      }
      return;
    }
    if (notice) {
      notice.innerHTML = `<span class="text-emerald-400 font-bold">Liquidity Added On-Chain! <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      notice.classList.remove("hidden");
    }
    saveLocalTx({
      title: `Add Liquidity ${amtA} ${getTokenDisplayLabel(symA)} + ${amtB} ${getTokenDisplayLabel(symB)}`,
      subtitle: `${net.name} • ${feePct}% Pool`,
      txHash,
      explorerUrl: expUrl
    });
    await refreshBalance();
    await refreshAddLiqSelectedPosition(true);
  } catch (err) {
    if (notice) {
      notice.innerHTML = `<span class="text-red-400">Add liquidity failed: ${escapeHtml(err.message)}</span>`;
      notice.classList.remove("hidden");
    }
  }
}

async function importCustomTokenForLiquidity() {
  const inputEl = document.getElementById("addLiqCustomAddr");
  const slotEl = document.getElementById("addLiqCustomSlot");
  const statusEl = document.getElementById("addLiqCustomStatus");
  const rawAddr = (inputEl?.value || "").trim();
  const net = NETWORKS[activeNetKey];

  const showStatus = (html, cls = "text-gray-300") => {
    if (!statusEl) return;
    statusEl.className = `text-[11px] ${cls}`;
    statusEl.innerHTML = html;
    statusEl.classList.remove("hidden");
  };

  if (!/^0x[a-fA-F0-9]{40}$/.test(rawAddr)) {
    return showStatus("Enter a valid 0x ERC-20 token contract address.", "text-red-400");
  }

  try {
    showStatus(`Inspecting token contract on ${net?.name || "active chain"}...`, "text-cyan-300");
    const code = await rpcRequest("eth_getCode", [rawAddr, "latest"]);
    if (!code || code === "0x") {
      return showStatus(`No smart contract found at ${rawAddr.slice(0, 10)}... on ${net?.name || "this chain"}. Deploy an ERC-20 contract first.`, "text-amber-300");
    }

    const [nHex, sHex, dHex] = await Promise.all([
      rpcRequest("eth_call", [{ to: rawAddr, data: "0x06fdde03" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: rawAddr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: rawAddr, data: "0x313ce567" }, "latest"]).catch(() => "0x")
    ]);
    const tokenName = decodeStr(nHex) || "Custom Token";
    let tokenSym = (decodeStr(sHex) || "TKN").toUpperCase().replace(/[^A-Z0-9_]/g, "");
    if (!tokenSym || tokenSym === "NATIVE_HMX" || tokenSym === "WHMX") {
      tokenSym = `TKN_${rawAddr.slice(2, 6).toUpperCase()}`;
    }
    const tokenDec = dHex && dHex !== "0x" ? (parseInt(dHex, 16) || 18) : 18;

    let selectedKey = tokenSym;
    const byAddr = TOKENS.find(t => String(t.address || "").toLowerCase() === rawAddr.toLowerCase());
    if (byAddr) {
      selectedKey = byAddr.symbol;
    } else {
      const bySym = TOKENS.find(t => t.symbol.toUpperCase() === tokenSym);
      if (bySym && !bySym.isNative && !bySym.isWrappedNative) {
        const oldHasCode = await hasContractCodeCached(bySym.address);
        if (!oldHasCode) {
          bySym.address = rawAddr;
          bySym.name = tokenName;
          bySym.decimals = tokenDec;
          bySym.isCustom = true;
          saveCustomTokenToStorage(bySym);
          selectedKey = bySym.symbol;
        } else {
          selectedKey = `${tokenSym}_${rawAddr.slice(2, 6).toUpperCase()}`;
        }
      }
      if (!TOKENS.some(t => t.symbol === selectedKey)) {
        const newTok = {
          symbol: selectedKey,
          label: `${tokenSym} (${rawAddr.slice(0, 6)}...${rawAddr.slice(-4)})`,
          name: tokenName,
          address: rawAddr,
          decimals: tokenDec,
          price: PRICES[tokenSym] ?? 1.0,
          change24h: 0,
          balance: 0,
          verified: false,
          isCustom: true
        };
        TOKENS.push(newTok);
        PRICES[selectedKey] = PRICES[selectedKey] ?? 1.0;
        saveCustomTokenToStorage(newTok);
      }
    }

    tokenContractCodeCache.set(`${activeNetKey}:${rawAddr.toLowerCase()}`, true);
    populateSwapTokenSelects();

    const targetId = slotEl?.value === "A" ? "addLiqTokenA" : "addLiqTokenB";
    const targetSel = document.getElementById(targetId);
    if (targetSel) targetSel.value = selectedKey;

    if (walletAddress) {
      await refreshBalance();
    } else {
      updateAddLiqBalanceLabels();
    }
    renderTokensTable();
    if (inputEl) inputEl.value = "";
    showStatus(`Imported <b>${escapeHtml(tokenSym)}</b> (${escapeHtml(tokenName)}) &amp; selected as Token ${escapeHtml(slotEl?.value || "B")}.`, "text-emerald-400");
  } catch (err) {
    showStatus(`Import failed: ${escapeHtml(err.message)}`, "text-red-400");
  }
}

let userLiquidityCache = { key: "", ts: 0, positions: [] };
let userLiquidityScanPromise = null;
let selectedLiquidityPoolOverride = "";
const poolTokenMetaCache = new Map();

function weiToNumber(weiBigInt, decimals = 18) {
  try {
    const str = formatWeiToDecimal(weiBigInt, decimals, 8);
    return Number(str) || 0;
  } catch {
    return 0;
  }
}

async function resolvePoolTokenMeta(addr) {
  const lower = String(addr || "").toLowerCase();
  if (!/^0x[a-f0-9]{40}$/.test(lower)) {
    return { symbol: "TKN", shortSym: "TKN", decimals: 18, price: 0, address: addr };
  }
  const cacheKey = `${activeNetKey}:${lower}`;
  if (poolTokenMetaCache.has(cacheKey)) return poolTokenMetaCache.get(cacheKey);

  const cfg = getContractConfig();
  const isWhmx =
    (cfg.whmx && lower === cfg.whmx.toLowerCase()) ||
    lower === OFFICIAL_WHMX_ADDRESS.toLowerCase();
  const matched = TOKENS.find(t => String(t.address || "").toLowerCase() === lower);
  if (matched) {
    const shortSym = matched.symbol === "HMX"
      ? "HMX"
      : (matched.symbol === "WHMX" ? "WHMX" : getTokenShortSymbol(matched.symbol));
    const meta = {
      symbol: matched.symbol,
      shortSym,
      decimals: matched.decimals || 18,
      price: PRICES[matched.symbol] ?? matched.price ?? (isWhmx ? (PRICES.HMX || 1.45) : 0),
      address: addr
    };
    poolTokenMetaCache.set(cacheKey, meta);
    return meta;
  }
  if (isWhmx) {
    const meta = {
      symbol: "WHMX",
      shortSym: "WHMX",
      decimals: 18,
      price: PRICES.WHMX || PRICES.HMX || 1.45,
      address: addr
    };
    poolTokenMetaCache.set(cacheKey, meta);
    return meta;
  }

  const [sHex, dHex] = await Promise.all([
    rpcRequest("eth_call", [{ to: addr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
    rpcRequest("eth_call", [{ to: addr, data: "0x313ce567" }, "latest"]).catch(() => "0x")
  ]);
  const sym = (decodeStr(sHex) || `TKN_${addr.slice(2, 6).toUpperCase()}`).trim();
  const dec = dHex && dHex !== "0x" ? (parseInt(dHex, 16) || 18) : 18;
  const meta = {
    symbol: sym,
    shortSym: sym,
    decimals: dec,
    price: PRICES[sym.toUpperCase()] ?? 0,
    address: addr
  };
  poolTokenMetaCache.set(cacheKey, meta);
  return meta;
}

function getCandidateFactoriesForScan(primaryFactoryAddr) {
  const list = [primaryFactoryAddr, getContractConfig().factory];
  if (activeNetKey === "himex") {
    list.push(...KNOWN_HIMEX_FACTORY_FALLBACKS);
  }
  const seen = new Set();
  const out = [];
  for (const f of list) {
    const clean = String(f || "").trim();
    const low = clean.toLowerCase();
    if (/^0x[a-f0-9]{40}$/.test(low) && !/^0x0{40}$/.test(low) && !seen.has(low)) {
      seen.add(low);
      out.push(clean);
    }
  }
  return out;
}

async function findPoolAcrossFactories(
  primaryFactoryAddr,
  addrA,
  addrB,
  preferredFeePpm = 3000,
  preferredPoolAddr = "",
  preferActiveFactoryOnly = false
) {
  const a = String(addrA || "").toLowerCase();
  const b = String(addrB || "").toLowerCase();
  const primaryLow = String(primaryFactoryAddr || "").toLowerCase();
  const isPairMatch = (p) => {
    const t0 = String(p.token0 || "").toLowerCase();
    const t1 = String(p.token1 || "").toLowerCase();
    return (t0 === a && t1 === b) || (t0 === b && t1 === a);
  };
  const cachedExact = preferredPoolAddr
    ? (userLiquidityCache.positions || []).find((p) => p.poolAddr.toLowerCase() === preferredPoolAddr.toLowerCase() && isPairMatch(p))
    : null;
  if (cachedExact?.poolAddr && (!preferActiveFactoryOnly || String(cachedExact.factoryAddr || "").toLowerCase() === primaryLow)) {
    return {
      poolAddr: cachedExact.poolAddr,
      feeTierPpm: cachedExact.feeTierPpm,
      factoryAddr: cachedExact.factoryAddr || primaryFactoryAddr
    };
  }

  const positions = userLiquidityCache.positions || [];
  const cachedPrimary =
    positions.find((p) => isPairMatch(p) && String(p.factoryAddr || "").toLowerCase() === primaryLow && p.feeTierPpm === preferredFeePpm)
    || positions.find((p) => isPairMatch(p) && String(p.factoryAddr || "").toLowerCase() === primaryLow);
  if (cachedPrimary?.poolAddr) {
    return {
      poolAddr: cachedPrimary.poolAddr,
      feeTierPpm: cachedPrimary.feeTierPpm,
      factoryAddr: cachedPrimary.factoryAddr || primaryFactoryAddr
    };
  }

  if (!preferActiveFactoryOnly) {
    const cachedFallback =
      positions.find((p) => isPairMatch(p) && p.feeTierPpm === preferredFeePpm)
      || positions.find((p) => isPairMatch(p));
    if (cachedFallback?.poolAddr) {
      return {
        poolAddr: cachedFallback.poolAddr,
        feeTierPpm: cachedFallback.feeTierPpm,
        factoryAddr: cachedFallback.factoryAddr || primaryFactoryAddr
      };
    }
  }

  const factories = preferActiveFactoryOnly
    ? [primaryFactoryAddr].filter((f) => /^0x[a-fA-F0-9]{40}$/.test(String(f || "").trim()))
    : getCandidateFactoriesForScan(primaryFactoryAddr);
  for (const fac of factories) {
    const resolvedFee = await resolvePoolFeeTierOnChain(fac, addrA, addrB, preferredFeePpm);
    const getPoolData =
      "0x1698ee82" +
      padHex32(a.replace("0x", "")) +
      padHex32(b.replace("0x", "")) +
      padHex32(resolvedFee.toString(16));
    const poolHex = await rpcRequest("eth_call", [{ to: fac, data: getPoolData }, "latest"]).catch(() => "0x");
    const poolAddr = poolHex && poolHex.length >= 66 ? ("0x" + poolHex.slice(-40)) : "";
    if (poolAddr && !/^0x0{40}$/i.test(poolAddr)) {
      return { poolAddr, feeTierPpm: resolvedFee, factoryAddr: fac };
    }
  }
  return { poolAddr: "", feeTierPpm: preferredFeePpm, factoryAddr: primaryFactoryAddr };
}

async function scanOnChainUserLiquidityPositions(force = false) {
  if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
    userLiquidityCache = { key: "", ts: 0, positions: [] };
    renderAllUserLiquidityLists();
    return [];
  }
  const cfg = getContractConfig();
  let factoryAddr = cfg.factory;
  try {
    if (/^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
      factoryAddr = await verifyRouterFactoryOnChain(cfg.router, cfg.factory);
    }
  } catch {
    factoryAddr = cfg.factory;
  }
  const candidateFactories = getCandidateFactoriesForScan(factoryAddr);
  if (candidateFactories.length === 0) {
    userLiquidityCache = { key: "", ts: 0, positions: [] };
    renderAllUserLiquidityLists();
    return [];
  }

  const cacheKey = `${activeNetKey}:${walletAddress.toLowerCase()}:${candidateFactories.join(",").toLowerCase()}`;
  if (!force && userLiquidityCache.key === cacheKey && Date.now() - userLiquidityCache.ts < 12000) {
    renderAllUserLiquidityLists();
    return userLiquidityCache.positions;
  }
  if (!force && userLiquidityScanPromise) {
    return userLiquidityScanPromise;
  }

  userLiquidityScanPromise = (async () => {
    try {
      const factoryPoolArrays = await Promise.all(
        candidateFactories.map(async (fac) => {
          const lenHex = await rpcRequest("eth_call", [{ to: fac, data: "0xefde4e64" }, "latest"]).catch(() => "0x0");
          const totalPools = Math.min(Number(BigInt(lenHex && lenHex !== "0x" ? lenHex : "0x0")), 100);
          if (!totalPools || totalPools <= 0) return [];
          const indices = Array.from({ length: totalPools }, (_, idx) => idx);
          return Promise.all(
            indices.map(async (i) => {
              const data = "0x41d1de97" + padHex32(i.toString(16));
              const hex = await rpcRequest("eth_call", [{ to: fac, data }, "latest"]).catch(() => "0x");
              const poolAddr = hex && hex.length >= 66 ? ("0x" + hex.slice(-40)) : "";
              return poolAddr ? { poolAddr, factoryAddr: fac } : null;
            })
          );
        })
      );

      const poolSet = new Map();
      const addCandidatePool = (addr, fac = "") => {
        const clean = String(addr || "").trim();
        const low = clean.toLowerCase();
        if (/^0x[a-f0-9]{40}$/.test(low) && !/^0x0{40}$/.test(low) && !poolSet.has(low)) {
          poolSet.set(low, { poolAddr: clean, factoryAddr: fac });
        }
      };
      for (const arr of factoryPoolArrays) {
        for (const item of arr) {
          if (item?.poolAddr) addCandidatePool(item.poolAddr, item.factoryAddr || "");
        }
      }
      if (activeNetKey === "himex") {
        for (const p of KNOWN_HIMEX_POOL_FALLBACKS) addCandidatePool(p, "");
      }
      const validPools = Array.from(poolSet.values());

      if (validPools.length === 0) {
        userLiquidityCache = { key: cacheKey, ts: Date.now(), positions: [] };
        renderAllUserLiquidityLists();
        return [];
      }

      const lpBalances = await Promise.all(
        validPools.map(async ({ poolAddr, factoryAddr: scannedFac }) => {
          const lp = await fetchErc20BalanceRaw(poolAddr, walletAddress).catch(() => 0n);
          return { poolAddr, factoryAddr: scannedFac, userLp: BigInt(lp || 0n) };
        })
      );

      const activeEntries = lpBalances.filter(x => x.userLp > 0n);
      const positions = (await Promise.all(
        activeEntries.map(async ({ poolAddr, factoryAddr: scannedFac, userLp }) => {
          const [resHex, t0Hex, t1Hex, tsHex, feeHex, symHex, poolFacHex] = await Promise.all([
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x0902f1ac" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x0dfe1681" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0xd21220a7" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x18160ddd" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x72f5d98a" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
            rpcRequest("eth_call", [{ to: poolAddr, data: "0xc45a0155" }, "latest"]).catch(() => "0x")
          ]);
          const cleanRes = (resHex || "0x").replace(/^0x/, "");
          const reserve0 = cleanRes.length >= 64 ? BigInt("0x" + cleanRes.slice(0, 64)) : 0n;
          const reserve1 = cleanRes.length >= 128 ? BigInt("0x" + cleanRes.slice(64, 128)) : 0n;
          const token0 = t0Hex && t0Hex.length >= 66 ? ("0x" + t0Hex.slice(-40)) : "";
          const token1 = t1Hex && t1Hex.length >= 66 ? ("0x" + t1Hex.slice(-40)) : "";
          const totalSupply = tsHex && tsHex !== "0x" ? BigInt(tsHex) : 0n;
          const feeTierPpm = feeHex && feeHex !== "0x" ? (Number(BigInt(feeHex)) || 3000) : 3000;
          const poolFacAddr = poolFacHex && poolFacHex.length >= 66 ? ("0x" + poolFacHex.slice(-40)) : scannedFac;
          const hasModernLp = Boolean(symHex && symHex !== "0x" && decodeStr(symHex));

          if (!token0 || !token1 || totalSupply <= 0n) return null;
          const userAmt0 = (userLp * reserve0) / totalSupply;
          const userAmt1 = (userLp * reserve1) / totalSupply;
          const sharePct = Number((userLp * 1000000n) / totalSupply) / 10000;

          const [meta0, meta1] = await Promise.all([
            resolvePoolTokenMeta(token0),
            resolvePoolTokenMeta(token1)
          ]);
          const amt0Num = weiToNumber(userAmt0, meta0.decimals);
          const amt1Num = weiToNumber(userAmt1, meta1.decimals);
          const usdVal = (amt0Num * (meta0.price || 0)) + (amt1Num * (meta1.price || 0));

          return {
            poolAddr,
            factoryAddr: poolFacAddr,
            hasModernLp,
            isLegacyPool: !hasModernLp,
            token0,
            token1,
            sym0: meta0.shortSym,
            sym1: meta1.shortSym,
            dec0: meta0.decimals,
            dec1: meta1.decimals,
            reserve0,
            reserve1,
            totalSupply,
            userLp,
            userAmt0,
            userAmt1,
            sharePct,
            feeTierPpm,
            usdVal
          };
        })
      )).filter(Boolean);

      userLiquidityCache = { key: cacheKey, ts: Date.now(), positions };
      renderAllUserLiquidityLists();
      return positions;
    } catch (e) {
      console.warn("Liquidity position scan error:", e);
      renderAllUserLiquidityLists();
      return [];
    } finally {
      userLiquidityScanPromise = null;
    }
  })();

  return userLiquidityScanPromise;
}

function renderAllUserLiquidityLists() {
  const net = NETWORKS[activeNetKey];
  const positions = walletAddress ? (userLiquidityCache.positions || []) : [];
  const totalLpUsd = positions.reduce((acc, p) => acc + (Number(p.usdVal) || 0), 0);

  const portTotalEl = document.getElementById("portLiquidityTotalUsd");
  if (portTotalEl) portTotalEl.innerText = "$" + formatUsd(totalLpUsd);
  const swapTotalEl = document.getElementById("swapLiquidityTotalUsd");
  if (swapTotalEl) swapTotalEl.innerText = "$" + formatUsd(totalLpUsd);
  const homeTotalEl = document.getElementById("homeLiquidityTotalUsd");
  if (homeTotalEl) homeTotalEl.innerText = "$" + formatUsd(totalLpUsd);

  const buildCardsHtml = (mode) => {
    if (!walletAddress) {
      if (mode === "swap" || mode === "home") {
        return `<div class="col-span-full flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0d111a] border border-gray-800 text-gray-300">
          <span>Connect your wallet to see which coins you added liquidity to &amp; your balances.</span>
          <button type="button" onclick="connectWeb3Wallet()" class="px-3 py-1 rounded-lg gold-bg text-xs font-extrabold">Connect Wallet</button>
        </div>`;
      }
      return `<div class="text-gray-400 text-center py-2">Connect wallet to view your added liquidity.</div>`;
    }
    if (positions.length === 0) {
      return `<div class="col-span-full text-gray-400 text-center py-2">No active added liquidity found on ${escapeHtml(net?.name || "this network")} yet.</div>`;
    }
    return positions.map((p) => {
      const feePctLabel = Number((p.feeTierPpm || 3000) / 10000);
      const amt0Str = formatWeiToDecimal(p.userAmt0, p.dec0, 4);
      const amt1Str = formatWeiToDecimal(p.userAmt1, p.dec1, 4);
      const lpStr = formatWeiToDecimal(p.userLp, 18, 6);
      const usdBadge = p.usdVal > 0 ? ` (~$${formatUsd(p.usdVal)})` : "";
      const safeA = escapeHtml(p.token0);
      const safeB = escapeHtml(p.token1);
      const safePool = escapeHtml(p.poolAddr);
      const poolStatusBadge = p.isLegacyPool
        ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">Legacy Locked</span>`
        : `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">V2 Withdrawable</span>`;

      if (mode === "remove") {
        return `
          <button type="button" onclick="selectLiquidityPosition('${safeA}', '${safeB}', ${p.feeTierPpm}, 'remove-liq', '${safePool}')" class="w-full text-left p-2.5 rounded-xl bg-[#0d111a] hover:bg-[#141c2c] border ${p.isLegacyPool ? "border-amber-500/35" : "border-cyan-500/30"} transition space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-white">${escapeHtml(p.sym0)} / ${escapeHtml(p.sym1)} <span class="text-[10px] text-cyan-300 font-bold">(${feePctLabel}%)</span> ${poolStatusBadge}</span>
              <span class="text-[10px] font-bold text-yellow-400">${lpStr} HMX-LP (${p.sharePct.toFixed(2)}%)</span>
            </div>
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-emerald-400 font-bold">Added: ${amt0Str} ${escapeHtml(p.sym0)} + ${amt1Str} ${escapeHtml(p.sym1)}${usdBadge}</span>
              <span class="${p.isLegacyPool ? "text-amber-300" : "text-cyan-300"} font-bold shrink-0">${p.isLegacyPool ? "Inspect" : "Select"} &rarr;</span>
            </div>
          </button>
        `;
      }

      return `
        <div class="p-2.5 rounded-xl bg-[#0d111a] border ${p.isLegacyPool ? "border-amber-500/35" : "border-cyan-500/30"} space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-extrabold text-white">${escapeHtml(p.sym0)} / ${escapeHtml(p.sym1)} <span class="text-[10px] text-cyan-300 font-bold">(${feePctLabel}%)</span> ${poolStatusBadge}</span>
            <span class="text-[10px] font-mono text-gray-400">${p.poolAddr.slice(0, 6)}...${p.poolAddr.slice(-4)}</span>
          </div>
          <div class="text-[11px] font-bold text-emerald-400">Added: ${amt0Str} ${escapeHtml(p.sym0)} + ${amt1Str} ${escapeHtml(p.sym1)}${usdBadge}</div>
          <div class="flex items-center justify-between gap-2 text-[10px] text-gray-400">
            <span>LP: <b class="text-yellow-400">${lpStr} HMX-LP</b> (${p.sharePct.toFixed(2)}% share)</span>
            <div class="flex gap-1.5 shrink-0">
              <button type="button" onclick="selectLiquidityPosition('${safeA}', '${safeB}', ${p.feeTierPpm}, 'add-liq', '${safePool}')" class="px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold">+ Add New</button>
              <button type="button" onclick="selectLiquidityPosition('${safeA}', '${safeB}', ${p.feeTierPpm}, 'remove-liq', '${safePool}')" class="px-2 py-0.5 rounded ${p.isLegacyPool ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300" : "bg-red-600/20 hover:bg-red-600/30 text-red-300"} font-bold">${p.isLegacyPool ? "Inspect" : "Withdraw"}</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  };

  const addListEl = document.getElementById("addLiqAllPositionsList");
  if (addListEl) addListEl.innerHTML = buildCardsHtml("add");

  const remListEl = document.getElementById("remLiqAllPositionsList");
  if (remListEl) remListEl.innerHTML = buildCardsHtml("remove");

  const portListEl = document.getElementById("portLiquidityList");
  if (portListEl) portListEl.innerHTML = buildCardsHtml("portfolio");

  const swapListEl = document.getElementById("swapLiquidityList");
  if (swapListEl) swapListEl.innerHTML = buildCardsHtml("swap");

  const homeListEl = document.getElementById("homeLiquidityList");
  if (homeListEl) homeListEl.innerHTML = buildCardsHtml("home");
}

async function resolveDropdownSymbolForAddress(addr) {
  const lower = String(addr || "").toLowerCase();
  const cfg = getContractConfig();
  const isWhmx =
    (cfg.whmx && lower === cfg.whmx.toLowerCase()) ||
    lower === OFFICIAL_WHMX_ADDRESS.toLowerCase();
  if (isWhmx && TOKENS.some(t => t.symbol === "NATIVE_HMX")) {
    return "NATIVE_HMX";
  }
  const existing = TOKENS.find(t => String(t.address || "").toLowerCase() === lower);
  if (existing) return existing.symbol;

  const [nHex, sHex, dHex] = await Promise.all([
    rpcRequest("eth_call", [{ to: addr, data: "0x06fdde03" }, "latest"]).catch(() => "0x"),
    rpcRequest("eth_call", [{ to: addr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
    rpcRequest("eth_call", [{ to: addr, data: "0x313ce567" }, "latest"]).catch(() => "0x")
  ]);
  const tokenName = decodeStr(nHex) || "Custom Token";
  let tokenSym = (decodeStr(sHex) || "TKN").toUpperCase().replace(/[^A-Z0-9_]/g, "");
  if (!tokenSym || TOKENS.some(t => t.symbol === tokenSym)) {
    tokenSym = `${tokenSym || "TKN"}_${addr.slice(2, 6).toUpperCase()}`;
  }
  const tokenDec = dHex && dHex !== "0x" ? (parseInt(dHex, 16) || 18) : 18;
  const newTok = {
    symbol: tokenSym,
    label: `${tokenSym} (${addr.slice(0, 6)}...${addr.slice(-4)})`,
    name: tokenName,
    address: addr,
    decimals: tokenDec,
    price: PRICES[tokenSym] ?? 0,
    change24h: 0,
    balance: 0,
    verified: false,
    isCustom: true
  };
  TOKENS.push(newTok);
  saveCustomTokenToStorage(newTok);
  populateSwapTokenSelects();
  return tokenSym;
}

async function selectLiquidityPosition(addr0, addr1, feeTierPpm = 3000, targetPage = "remove-liq", preferredPoolAddr = "") {
  try {
    selectedLiquidityPoolOverride = preferredPoolAddr || "";
    const [sym0, sym1] = await Promise.all([
      resolveDropdownSymbolForAddress(addr0),
      resolveDropdownSymbolForAddress(addr1)
    ]);
    const feeStr = String(Number(feeTierPpm || 3000) / 10000);
    if (targetPage === "add-liq") {
      const aEl = document.getElementById("addLiqTokenA");
      const bEl = document.getElementById("addLiqTokenB");
      const fEl = document.getElementById("addLiqFeeTier");
      if (aEl) aEl.value = sym0;
      if (bEl) bEl.value = sym1;
      if (fEl && [...fEl.options].some(o => o.value === feeStr)) fEl.value = feeStr;
      openPage("add-liq");
    } else {
      const aEl = document.getElementById("remLiqTokenA");
      const bEl = document.getElementById("remLiqTokenB");
      const fEl = document.getElementById("remLiqFeeTier");
      if (aEl) aEl.value = sym0;
      if (bEl) bEl.value = sym1;
      if (fEl && [...fEl.options].some(o => o.value === feeStr)) fEl.value = feeStr;
      openPage("remove-liq");
    }
  } catch (e) {
    console.warn("selectLiquidityPosition error:", e);
  }
}

function openRemoveLiqForSelection() {
  const symA = document.getElementById("addLiqTokenA")?.value || "NATIVE_HMX";
  const symB = document.getElementById("addLiqTokenB")?.value || "USDT";
  const feeVal = document.getElementById("addLiqFeeTier")?.value || "0.3";
  selectedLiquidityPoolOverride = "";
  const remA = document.getElementById("remLiqTokenA");
  const remB = document.getElementById("remLiqTokenB");
  const remF = document.getElementById("remLiqFeeTier");
  if (remA) remA.value = symA;
  if (remB) remB.value = symB;
  if (remF && [...remF.options].some(o => o.value === feeVal)) remF.value = feeVal;
  openPage("remove-liq");
}

function onRemLiqSelectionChanged() {
  selectedLiquidityPoolOverride = "";
  refreshRemoveLiqPoolInfo(false);
}

function onAddLiqSelectionChanged() {
  selectedLiquidityPoolOverride = "";
  updateAddLiqBalanceLabels();
}

async function refreshAddLiqSelectedPosition(force = false) {
  const poolEl = document.getElementById("addLiqCurPoolAddr");
  const resEl = document.getElementById("addLiqCurPoolReserves");
  const addedEl = document.getElementById("addLiqCurAddedTokens");
  const lpEl = document.getElementById("addLiqCurLpBal");
  const withdrawRow = document.getElementById("addLiqCurWithdrawRow");
  if (!poolEl || !resEl || !addedEl || !lpEl) return;

  const symA = document.getElementById("addLiqTokenA")?.value || "NATIVE_HMX";
  const symB = document.getElementById("addLiqTokenB")?.value || "USDT";
  const feeSelect = document.getElementById("addLiqFeeTier");
  const feePct = parseFloat(feeSelect?.value || "0.3") || 0.3;
  const selectedFeePpm = Math.max(1, Math.min(100000, Math.round(feePct * 10000)));
  const cfg = getContractConfig();

  if (walletAddress) {
    scanOnChainUserLiquidityPositions(force).catch(() => {});
  } else {
    renderAllUserLiquidityLists();
  }

  if (symA === symB || ((symA === "NATIVE_HMX" && symB === "WHMX") || (symA === "WHMX" && symB === "NATIVE_HMX"))) {
    poolEl.innerText = "Select two distinct tokens";
    resEl.innerText = "--";
    addedEl.innerText = "--";
    lpEl.innerText = "--";
    if (withdrawRow) withdrawRow.classList.add("hidden");
    return;
  }

  try {
    const validFactoryAddr = await verifyRouterFactoryOnChain(cfg.router, cfg.factory).catch(() => cfg.factory);
    const tokA = TOKENS.find(t => t.symbol === symA) || null;
    const tokB = TOKENS.find(t => t.symbol === symB) || null;
    const addrA = symA === "NATIVE_HMX" ? await resolveWhmxForNativeAction(cfg) : (tokA?.address || "");
    const addrB = symB === "NATIVE_HMX" ? await resolveWhmxForNativeAction(cfg) : (tokB?.address || "");
    if (!/^0x[a-fA-F0-9]{40}$/.test(validFactoryAddr) || !/^0x[a-fA-F0-9]{40}$/.test(addrA) || !/^0x[a-fA-F0-9]{40}$/.test(addrB)) {
      poolEl.innerText = "Invalid token or factory";
      resEl.innerText = "--";
      addedEl.innerText = "--";
      lpEl.innerText = "--";
      if (withdrawRow) withdrawRow.classList.add("hidden");
      return;
    }

    const found = await findPoolAcrossFactories(validFactoryAddr, addrA, addrB, selectedFeePpm, "", true);
    const resolvedFeePpm = found.feeTierPpm;
    if (feeSelect && resolvedFeePpm !== selectedFeePpm) {
      const targetVal = String(resolvedFeePpm / 10000);
      if ([...feeSelect.options].some(o => o.value === targetVal)) feeSelect.value = targetVal;
    }
    const poolAddr = found.poolAddr;

    if (!poolAddr || /^0x0{40}$/i.test(poolAddr)) {
      poolEl.innerText = "Not created on V2 Factory yet (Supply deploys V2 pool)";
      resEl.innerText = "0 + 0";
      addedEl.innerText = "0 (New V2 Pool)";
      lpEl.innerText = "0 HMX-LP (0%)";
      if (withdrawRow) withdrawRow.classList.add("hidden");
      return;
    }

    poolEl.innerText = `${poolAddr.slice(0, 8)}...${poolAddr.slice(-6)}`;
    const [resHex, t0Hex, tsHex, lpHex] = await Promise.all([
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x0902f1ac" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x0dfe1681" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x18160ddd" }, "latest"]).catch(() => "0x"),
      walletAddress ? fetchErc20BalanceRaw(poolAddr, walletAddress).catch(() => 0n) : Promise.resolve(0n)
    ]);

    const cleanRes = (resHex || "0x").replace(/^0x/, "");
    const reserve0 = cleanRes.length >= 64 ? BigInt("0x" + cleanRes.slice(0, 64)) : 0n;
    const reserve1 = cleanRes.length >= 128 ? BigInt("0x" + cleanRes.slice(64, 128)) : 0n;
    const token0 = t0Hex && t0Hex.length >= 66 ? ("0x" + t0Hex.slice(-40)) : "";
    const totalSupply = tsHex && tsHex !== "0x" ? BigInt(tsHex) : 0n;
    const userLp = BigInt(lpHex || 0n);

    const aIsZero = token0 && addrA.toLowerCase() === token0.toLowerCase();
    const resA = aIsZero ? reserve0 : reserve1;
    const resB = aIsZero ? reserve1 : reserve0;
    const decA = tokA?.decimals || 18;
    const decB = tokB?.decimals || 18;
    const shortA = getPairTokenShortSymbol(symA, symB);
    const shortB = getPairTokenShortSymbol(symB, symA);

    resEl.innerText = `${formatWeiToDecimal(resA, decA, 4)} ${shortA} + ${formatWeiToDecimal(resB, decB, 4)} ${shortB}`;

    if (!walletAddress) {
      addedEl.innerText = "Connect wallet";
      lpEl.innerText = "--";
      if (withdrawRow) withdrawRow.classList.add("hidden");
      return;
    }

    if (userLp <= 0n || totalSupply <= 0n) {
      addedEl.innerText = `0 ${shortA} + 0 ${shortB}`;
      lpEl.innerText = "0 HMX-LP (0.00%)";
      if (withdrawRow) withdrawRow.classList.add("hidden");
      return;
    }

    const addedA = (userLp * resA) / totalSupply;
    const addedB = (userLp * resB) / totalSupply;
    const sharePct = Number((userLp * 1000000n) / totalSupply) / 10000;
    const priceA = PRICES[symA] ?? tokA?.price ?? 0;
    const priceB = PRICES[symB] ?? tokB?.price ?? 0;
    const usdVal = (weiToNumber(addedA, decA) * priceA) + (weiToNumber(addedB, decB) * priceB);
    const usdTxt = usdVal > 0 ? ` (~$${formatUsd(usdVal)})` : "";

    addedEl.innerText = `${formatWeiToDecimal(addedA, decA, 4)} ${shortA} + ${formatWeiToDecimal(addedB, decB, 4)} ${shortB}${usdTxt}`;
    lpEl.innerText = `${formatWeiToDecimal(userLp, 18, 6)} HMX-LP (${sharePct.toFixed(2)}%)`;
    if (withdrawRow) withdrawRow.classList.remove("hidden");
  } catch {
    poolEl.innerText = "Lookup error";
    resEl.innerText = "--";
    addedEl.innerText = "--";
    lpEl.innerText = "--";
    if (withdrawRow) withdrawRow.classList.add("hidden");
  }
}

let remLiqState = {
  poolAddr: "",
  factoryAddr: "",
  token0: "",
  token1: "",
  reserve0: 0n,
  reserve1: 0n,
  totalSupply: 0n,
  userLp: 0n,
  feeTierPpm: 3000,
  symA: "NATIVE_HMX",
  symB: "USDT",
  addrA: "",
  addrB: "",
  tokA: null,
  tokB: null,
  hasBurnLiquidity: false,
  hasLpAllowance: false
};

function formatWeiToDecimal(weiBigInt, decimals = 18, maxFrac = 6) {
  try {
    const val = BigInt(weiBigInt || 0n);
    if (val <= 0n) return "0";
    const base = 10n ** BigInt(decimals);
    const whole = val / base;
    const rem = val % base;
    if (rem === 0n) return whole.toString();
    const fracStr = rem.toString().padStart(decimals, "0").slice(0, maxFrac).replace(/0+$/, "");
    return fracStr ? `${whole.toString()}.${fracStr}` : whole.toString();
  } catch {
    return "0";
  }
}

function onRemLiqSliderChange(val) {
  const lbl = document.getElementById("remPctLabel");
  if (lbl) lbl.innerText = `${val}%`;
  updateRemoveLiqPreview();
}

function setRemLiqPct(pct) {
  const slider = document.getElementById("remLiqPct");
  if (slider) slider.value = String(pct);
  onRemLiqSliderChange(pct);
}

function updateRemoveLiqPreview() {
  const outEl = document.getElementById("remLiqEstOutLabel");
  const addedEl = document.getElementById("remLiqAddedBalLabel");
  if (!outEl) return;
  const pct = BigInt(parseInt(document.getElementById("remLiqPct")?.value || "50", 10) || 50);
  const s = remLiqState;
  const shortA = getPairTokenShortSymbol(s.symA, s.symB);
  const shortB = getPairTokenShortSymbol(s.symB, s.symA);
  if (!s.poolAddr || /^0x0{40}$/i.test(s.poolAddr) || s.userLp <= 0n || s.totalSupply <= 0n) {
    outEl.innerText = "--";
    if (addedEl) {
      addedEl.innerText = walletAddress ? `0 ${shortA} + 0 ${shortB}` : "Connect wallet";
    }
    return;
  }

  const aIsZero = s.addrA && s.token0 && s.addrA.toLowerCase() === s.token0.toLowerCase();
  const decA = s.tokA?.decimals || 18;
  const decB = s.tokB?.decimals || 18;
  const priceA = PRICES[s.symA] ?? s.tokA?.price ?? 0;
  const priceB = PRICES[s.symB] ?? s.tokB?.price ?? 0;

  // Full 100% added balance belonging to user
  const full0 = (s.userLp * s.reserve0) / s.totalSupply;
  const full1 = (s.userLp * s.reserve1) / s.totalSupply;
  const fullA = aIsZero ? full0 : full1;
  const fullB = aIsZero ? full1 : full0;
  const fullUsd = (weiToNumber(fullA, decA) * priceA) + (weiToNumber(fullB, decB) * priceB);
  const fullUsdTxt = fullUsd > 0 ? ` (~$${formatUsd(fullUsd)})` : "";
  if (addedEl) {
    addedEl.innerText = `${formatWeiToDecimal(fullA, decA, 4)} ${shortA} + ${formatWeiToDecimal(fullB, decB, 4)} ${shortB}${fullUsdTxt}`;
  }

  // Selected % withdrawal preview
  const lpToBurn = pct === 100n ? s.userLp : (s.userLp * pct) / 100n;
  const est0 = (lpToBurn * s.reserve0) / s.totalSupply;
  const est1 = (lpToBurn * s.reserve1) / s.totalSupply;
  const estA = aIsZero ? est0 : est1;
  const estB = aIsZero ? est1 : est0;
  const estUsd = (weiToNumber(estA, decA) * priceA) + (weiToNumber(estB, decB) * priceB);
  const estUsdTxt = estUsd > 0 ? ` (~$${formatUsd(estUsd)})` : "";
  outEl.innerText = `~${formatWeiToDecimal(estA, decA, 4)} ${shortA} + ${formatWeiToDecimal(estB, decB, 4)} ${shortB}${estUsdTxt}`;
}

function updateRemoveLiqButtonState(isLegacyLocked) {
  const submitBtn = document.getElementById("remLiqSubmitBtn");
  if (!submitBtn) return;
  if (isLegacyLocked) {
    submitBtn.disabled = true;
    submitBtn.innerText = "Legacy Pool Locked (Withdraw Unsupported)";
    submitBtn.className = "w-full py-3 rounded-xl bg-gray-800 border border-amber-500/40 text-amber-300 font-extrabold text-sm cursor-not-allowed";
  } else {
    submitBtn.disabled = false;
    submitBtn.innerText = "Withdraw Liquidity";
    submitBtn.className = "w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm";
  }
}

async function refreshRemoveLiqPoolInfo(force = false) {
  const poolEl = document.getElementById("remLiqPoolAddrLabel");
  const reservesEl = document.getElementById("remLiqTotalReservesLabel");
  const addedEl = document.getElementById("remLiqAddedBalLabel");
  const lpEl = document.getElementById("remLiqLpBalLabel");
  const notice = document.getElementById("remLiqNotice");
  const symA = document.getElementById("remLiqTokenA")?.value || "NATIVE_HMX";
  const symB = document.getElementById("remLiqTokenB")?.value || "USDT";
  const feeSelect = document.getElementById("remLiqFeeTier");
  const feePct = parseFloat(feeSelect?.value || "0.3") || 0.3;
  const selectedFeePpm = Math.max(1, Math.min(100000, Math.round(feePct * 10000)));
  const cfg = getContractConfig();
  if (notice) notice.classList.add("hidden");
  updateRemoveLiqButtonState(false);

  if (walletAddress) {
    scanOnChainUserLiquidityPositions(force).catch(() => {});
  } else {
    renderAllUserLiquidityLists();
  }

  remLiqState = {
    poolAddr: "",
    factoryAddr: "",
    token0: "",
    token1: "",
    reserve0: 0n,
    reserve1: 0n,
    totalSupply: 0n,
    userLp: 0n,
    feeTierPpm: selectedFeePpm,
    symA,
    symB,
    addrA: "",
    addrB: "",
    tokA: TOKENS.find(t => t.symbol === symA) || null,
    tokB: TOKENS.find(t => t.symbol === symB) || null,
    hasBurnLiquidity: false,
    hasLpAllowance: false
  };

  if (symA === symB || ((symA === "NATIVE_HMX" && symB === "WHMX") || (symA === "WHMX" && symB === "NATIVE_HMX"))) {
    if (poolEl) poolEl.innerText = "Select two distinct tokens";
    if (reservesEl) reservesEl.innerText = "--";
    if (addedEl) addedEl.innerText = "--";
    if (lpEl) lpEl.innerText = "--";
    updateRemoveLiqPreview();
    return;
  }

  try {
    const validFactoryAddr = await verifyRouterFactoryOnChain(cfg.router, cfg.factory).catch(() => cfg.factory);
    const addrA = symA === "NATIVE_HMX" ? await resolveWhmxForNativeAction(cfg) : (remLiqState.tokA?.address || "");
    const addrB = symB === "NATIVE_HMX" ? await resolveWhmxForNativeAction(cfg) : (remLiqState.tokB?.address || "");
    if (!/^0x[a-fA-F0-9]{40}$/.test(addrA) || !/^0x[a-fA-F0-9]{40}$/.test(addrB)) {
      if (poolEl) poolEl.innerText = "Invalid token address";
      if (reservesEl) reservesEl.innerText = "--";
      if (addedEl) addedEl.innerText = "--";
      if (lpEl) lpEl.innerText = "--";
      updateRemoveLiqPreview();
      return;
    }

    remLiqState.addrA = addrA;
    remLiqState.addrB = addrB;

    const found = await findPoolAcrossFactories(validFactoryAddr, addrA, addrB, selectedFeePpm, selectedLiquidityPoolOverride);
    const resolvedFeePpm = found.feeTierPpm;
    remLiqState.feeTierPpm = resolvedFeePpm;
    remLiqState.factoryAddr = found.factoryAddr || validFactoryAddr;
    if (feeSelect && resolvedFeePpm !== selectedFeePpm) {
      const targetVal = String(resolvedFeePpm / 10000);
      if ([...feeSelect.options].some(o => o.value === targetVal)) {
        feeSelect.value = targetVal;
      }
    }
    const poolAddr = found.poolAddr;

    if (!poolAddr || /^0x0{40}$/i.test(poolAddr)) {
      if (poolEl) poolEl.innerText = "No pool found for this pair";
      if (reservesEl) reservesEl.innerText = "0 + 0";
      if (addedEl) addedEl.innerText = "0";
      if (lpEl) lpEl.innerText = "0 HMX-LP (0%)";
      updateRemoveLiqPreview();
      return;
    }

    remLiqState.poolAddr = poolAddr;
    if (poolEl) poolEl.innerText = `${poolAddr.slice(0, 8)}...${poolAddr.slice(-6)}`;

    const [resHex, t0Hex, t1Hex, tsHex, lpHex, symHex, poolFacHex] = await Promise.all([
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x0902f1ac" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x0dfe1681" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0xd21220a7" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x18160ddd" }, "latest"]).catch(() => "0x"),
      walletAddress ? fetchErc20BalanceRaw(poolAddr, walletAddress).catch(() => 0n) : Promise.resolve(0n),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: poolAddr, data: "0xc45a0155" }, "latest"]).catch(() => "0x")
    ]);

    const cleanRes = (resHex || "0x").replace(/^0x/, "");
    if (cleanRes.length >= 128) {
      remLiqState.reserve0 = BigInt("0x" + cleanRes.slice(0, 64));
      remLiqState.reserve1 = BigInt("0x" + cleanRes.slice(64, 128));
    }
    if (t0Hex && t0Hex.length >= 66) remLiqState.token0 = "0x" + t0Hex.slice(-40);
    if (t1Hex && t1Hex.length >= 66) remLiqState.token1 = "0x" + t1Hex.slice(-40);
    if (tsHex && tsHex !== "0x") remLiqState.totalSupply = BigInt(tsHex);
    if (poolFacHex && poolFacHex.length >= 66) remLiqState.factoryAddr = "0x" + poolFacHex.slice(-40);
    remLiqState.userLp = BigInt(lpHex || 0n);

    const hasModernLp = Boolean(symHex && symHex !== "0x" && decodeStr(symHex));
    remLiqState.hasBurnLiquidity = hasModernLp;
    remLiqState.hasLpAllowance = hasModernLp;

    const aIsZero = remLiqState.token0 && addrA.toLowerCase() === remLiqState.token0.toLowerCase();
    const resA = aIsZero ? remLiqState.reserve0 : remLiqState.reserve1;
    const resB = aIsZero ? remLiqState.reserve1 : remLiqState.reserve0;
    const decA = remLiqState.tokA?.decimals || 18;
    const decB = remLiqState.tokB?.decimals || 18;
    const shortA = getPairTokenShortSymbol(symA, symB);
    const shortB = getPairTokenShortSymbol(symB, symA);
    if (reservesEl) {
      reservesEl.innerText = `${formatWeiToDecimal(resA, decA, 4)} ${shortA} + ${formatWeiToDecimal(resB, decB, 4)} ${shortB}`;
    }

    const sharePct = remLiqState.totalSupply > 0n
      ? (Number((remLiqState.userLp * 1000000n) / remLiqState.totalSupply) / 10000)
      : 0;

    if (lpEl) {
      lpEl.innerText = walletAddress
        ? `${formatWeiToDecimal(remLiqState.userLp, 18, 6)} HMX-LP (${sharePct.toFixed(2)}%)`
        : "Connect wallet";
    }
    updateRemoveLiqPreview();

    if (!hasModernLp && remLiqState.userLp > 0n) {
      updateRemoveLiqButtonState(true);
      const oldFacShort = remLiqState.factoryAddr
        ? `${remLiqState.factoryAddr.slice(0, 6)}...${remLiqState.factoryAddr.slice(-4)}`
        : "0xf3E1...4984";
      const newFacShort = `${validFactoryAddr.slice(0, 6)}...${validFactoryAddr.slice(-4)}`;
      if (notice) {
        notice.innerHTML = `<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-left space-y-1.5">
          <div><b>Legacy Pool Locked:</b> Pool <span class="font-mono">${escapeHtml(poolAddr.slice(0, 8))}...${escapeHtml(poolAddr.slice(-4))}</span> (old Factory <span class="font-mono">${escapeHtml(oldFacShort)}</span>) was deployed with immutable bytecode that has no LP <code>transfer</code> or <code>burnLiquidity</code>, so LP tokens cannot be withdrawn from this old contract on-chain.</div>
          <div class="text-cyan-200"><b>Fixed Contracts Active:</b> Your updated Factory (<span class="font-mono">${escapeHtml(newFacShort)}</span>) &amp; Router already support 100% Withdraw Liquidity on any new pool. <button type="button" onclick="openPage('add-liq')" class="underline font-extrabold text-emerald-300">Add Liquidity to New V2 Pool &rarr;</button></div>
        </div>`;
        notice.classList.remove("hidden");
      }
    }
  } catch (err) {
    if (poolEl) poolEl.innerText = "Pool lookup error";
    if (reservesEl) reservesEl.innerText = "--";
    if (addedEl) addedEl.innerText = "--";
    if (lpEl) lpEl.innerText = "--";
    if (notice) {
      notice.innerHTML = `<span class="text-amber-300">${escapeHtml(err.message)}</span>`;
      notice.classList.remove("hidden");
    }
  }
}

async function submitRemoveLiquidity() {
  const notice = document.getElementById("remLiqNotice");
  const provider = getEvmProvider();
  if (!provider) return connectWeb3Wallet();
  const net = NETWORKS[activeNetKey];
  const cfg = getContractConfig();
  if (!/^0x[a-fA-F0-9]{40}$/.test(cfg.router)) {
    if (notice) {
      notice.innerHTML = isOwnerWalletConnected()
        ? `Set your deployed <strong>HIMEX Swap Router</strong> address in <button onclick="openPage('admin')" class="underline text-cyan-400 font-bold">Admin &rarr; Contracts</button> first.`
        : `Liquidity router contract is not configured yet.`;
      notice.classList.remove("hidden");
    }
    return;
  }

  try {
    if (!walletAddress) {
      const accs = await provider.request({ method: "eth_requestAccounts" });
      walletAddress = accs[0];
      updateWalletHeaderUi();
    }
    await ensureEvmChain(provider, net);
    await refreshRemoveLiqPoolInfo();

    const s = remLiqState;
    if (!s.poolAddr || /^0x0{40}$/i.test(s.poolAddr)) {
      throw new Error(`No liquidity pool found for ${getTokenDisplayLabel(s.symA)} / ${getTokenDisplayLabel(s.symB)}.`);
    }
    if (s.userLp <= 0n) {
      throw new Error("You have 0 LP tokens in this pool to withdraw.");
    }
    if (!s.hasBurnLiquidity) {
      throw new Error(
        `Pool ${s.poolAddr.slice(0, 10)}... is on legacy Factory ${s.factoryAddr ? s.factoryAddr.slice(0, 10) + "..." : "0xf3E1..."} whose immutable bytecode lacks LP transfer & burnLiquidity. Create/add liquidity on your active V2 Factory (${cfg.factory.slice(0, 10)}...) to enable withdrawals.`
      );
    }

    const pct = BigInt(parseInt(document.getElementById("remLiqPct")?.value || "50", 10) || 50);
    const lpToBurn = pct === 100n ? s.userLp : (s.userLp * pct) / 100n;
    if (lpToBurn <= 0n) {
      throw new Error("Selected LP withdrawal amount is too small.");
    }

    const isNativeA = s.symA === "NATIVE_HMX";
    const isNativeB = s.symB === "NATIVE_HMX";
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200);

    const aIsZero = s.addrA.toLowerCase() === s.token0.toLowerCase();
    const est0 = s.totalSupply > 0n ? (lpToBurn * s.reserve0) / s.totalSupply : 0n;
    const est1 = s.totalSupply > 0n ? (lpToBurn * s.reserve1) / s.totalSupply : 0n;
    const estA = aIsZero ? est0 : est1;
    const estB = aIsZero ? est1 : est0;
    const minA = (estA * 97n) / 100n;
    const minB = (estB * 97n) / 100n;

    let withdrawTx = null;
    let modeLabel = "Withdraw Liquidity";

    if (isNativeA || isNativeB) {
      const ercAddr = isNativeA ? s.addrB : s.addrA;
      const minErc = isNativeA ? minB : minA;
      const minEth = isNativeA ? minA : minB;

      // First try Router.removeLiquidityETH (0x8df94767) if Pool supports approve & Router supports removeLiquidityETH
      if (s.hasLpAllowance) {
        await ensureErc20Allowance(provider, s.poolAddr, cfg.router, lpToBurn, notice, "LP Token (HMX-LP)");
        const routerData =
          "0x8df94767" +
          padHex32(ercAddr.toLowerCase().replace("0x", "")) +
          padHex32(s.feeTierPpm.toString(16)) +
          padHex32(lpToBurn.toString(16)) +
          padHex32(minErc.toString(16)) +
          padHex32(minEth.toString(16)) +
          padHex32(walletAddress.toLowerCase().replace("0x", "")) +
          padHex32(deadline.toString(16));
        const candidateTx = { from: walletAddress, to: cfg.router, value: "0x0", data: routerData };
        try {
          await preflightEstimateGas(candidateTx, "Remove Liquidity ETH");
          withdrawTx = candidateTx;
          modeLabel = "Remove Liquidity (Native HMX)";
        } catch {
          withdrawTx = null;
        }
      }
    }

    if (!withdrawTx) {
      // Fallback or ERC20+ERC20: call Pool.burnLiquidity(lpToBurn, walletAddress) -> 0x7e401aca
      const burnLiqData =
        "0x7e401aca" +
        padHex32(lpToBurn.toString(16)) +
        padHex32(walletAddress.toLowerCase().replace("0x", ""));
      const poolTx = { from: walletAddress, to: s.poolAddr, value: "0x0", data: burnLiqData };
      try {
        await preflightEstimateGas(poolTx, "Burn LP");
        withdrawTx = poolTx;
        modeLabel = (isNativeA || isNativeB) ? "Withdraw Liquidity (WHMX + Token)" : "Withdraw Liquidity";
      } catch {
        // Check if Router.removeLiquidity works even if burnLiquidity wasn't exposed
        if (s.hasLpAllowance) {
          await ensureErc20Allowance(provider, s.poolAddr, cfg.router, lpToBurn, notice, "LP Token (HMX-LP)");
          const routerData =
            "0x337141b1" +
            padHex32(s.addrA.toLowerCase().replace("0x", "")) +
            padHex32(s.addrB.toLowerCase().replace("0x", "")) +
            padHex32(s.feeTierPpm.toString(16)) +
            padHex32(lpToBurn.toString(16)) +
            padHex32(minA.toString(16)) +
            padHex32(minB.toString(16)) +
            padHex32(walletAddress.toLowerCase().replace("0x", "")) +
            padHex32(deadline.toString(16));
          const rTx = { from: walletAddress, to: cfg.router, value: "0x0", data: routerData };
          await preflightEstimateGas(rTx, "Remove Liquidity");
          withdrawTx = rTx;
        } else {
          throw new Error(
            `Pool ${s.poolAddr.slice(0, 10)}... uses legacy immutable HimexSwapPool bytecode without LP transfer/burnLiquidity. Create/add liquidity on active V2 Factory (${cfg.factory.slice(0, 10)}...) for withdrawable pools.`
          );
        }
      }
    }

    if (notice) {
      notice.innerHTML = `<span class="text-cyan-300 font-bold">Confirm ${pct}% ${modeLabel} (${formatWeiToDecimal(lpToBurn, 18, 6)} HMX-LP) in your wallet...</span>`;
      notice.classList.remove("hidden");
    }

    const txHash = await provider.request({
      method: "eth_sendTransaction",
      params: [withdrawTx]
    });
    const expUrl = `${net.explorer}/tx/${txHash}`;
    if (notice) {
      notice.innerHTML = `<span class="text-cyan-300 font-bold">Withdraw Tx Sent — confirming... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      notice.classList.remove("hidden");
    }
    const receipt = await waitForTxReceipt(txHash);
    if (!receipt) {
      if (notice) {
        notice.innerHTML = `<span class="text-amber-300 font-bold">Pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      }
      return;
    }
    if (notice) {
      notice.innerHTML = `<span class="text-emerald-400 font-bold">Liquidity Withdrawn On-Chain! <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`;
      notice.classList.remove("hidden");
    }
    saveLocalTx({
      title: `Remove ${pct}% Liquidity (${getPairTokenShortSymbol(s.symA, s.symB)}/${getPairTokenShortSymbol(s.symB, s.symA)})`,
      subtitle: `${net.name} • ${formatWeiToDecimal(lpToBurn, 18, 4)} HMX-LP`,
      txHash,
      explorerUrl: expUrl
    });
    await refreshBalance();
    await refreshRemoveLiqPoolInfo(true);
  } catch (err) {
    if (notice) {
      notice.innerHTML = `<span class="text-red-400">Withdraw failed: ${escapeHtml(err.message)}</span>`;
      notice.classList.remove("hidden");
    }
  }
}

function decodeStr(hex) {
  if (!hex || hex === "0x") return null;
  const clean = hex.replace(/^0x/, "");
  if (clean.length === 64) {
    let fixed = "";
    for (let i = 0; i < 64; i += 2) {
      const c = parseInt(clean.substr(i, 2), 16);
      if (c >= 32 && c <= 126) fixed += String.fromCharCode(c);
    }
    return fixed.trim() || null;
  }
  if (clean.length < 128) return null;
  const len = parseInt(clean.slice(64, 128), 16);
  if (!len || len > 100) return null;
  const data = clean.slice(128, 128 + len * 2);
  let out = "";
  for (let i = 0; i < data.length; i += 2) {
    const c = parseInt(data.substr(i, 2), 16);
    if (c >= 32 && c <= 126) out += String.fromCharCode(c);
  }
  return out.trim();
}

let lastInspectedListToken = null;

function onListAddrInputChange() {
  const addr = (document.getElementById("listAddrInput")?.value || "").trim().toLowerCase();
  if (lastInspectedListToken && lastInspectedListToken.address.toLowerCase() === addr) return;
  lastInspectedListToken = null;
  const lpName = document.getElementById("lpName");
  const lpSym = document.getElementById("lpSym");
  const lpDec = document.getElementById("lpDec");
  const preview = document.getElementById("listPreview");
  const msg = document.getElementById("listResultMsg");
  if (lpName) lpName.innerText = "-";
  if (lpSym) lpSym.innerText = "-";
  if (lpDec) lpDec.innerText = "18";
  if (preview) preview.classList.add("hidden");
  if (msg) {
    msg.innerText = "";
    msg.classList.add("hidden");
  }
}

async function inspectListToken() {
  const addr = (document.getElementById("listAddrInput")?.value || "").trim();
  const msg = document.getElementById("listResultMsg");
  const preview = document.getElementById("listPreview");
  const setListMsg = (text, cls = "text-xs text-center text-amber-300") => {
    if (!msg) return;
    msg.innerText = text;
    msg.className = cls;
    msg.classList.remove("hidden");
  };

  if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
    lastInspectedListToken = null;
    if (preview) preview.classList.add("hidden");
    setListMsg("Enter a valid 42-character 0x token contract address.", "text-xs text-center text-red-400");
    return null;
  }

  try {
    const net = NETWORKS[activeNetKey];
    const cfg = getContractConfig();
    setListMsg(`Inspecting contract bytecode on ${net?.name || "active chain"}...`, "text-xs text-center text-cyan-300");

    const code = await rpcRequest("eth_getCode", [addr, "latest"]);
    if (!code || code === "0x" || code.length <= 2) {
      lastInspectedListToken = null;
      if (preview) preview.classList.add("hidden");
      setListMsg(`No smart contract bytecode found at ${addr.slice(0, 10)}... on ${net?.name || "this network"}.`, "text-xs text-center text-red-400");
      return null;
    }

    const [nHex, sHex, dHex] = await Promise.all([
      rpcRequest("eth_call", [{ to: addr, data: "0x06fdde03" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: addr, data: "0x95d89b41" }, "latest"]).catch(() => "0x"),
      rpcRequest("eth_call", [{ to: addr, data: "0x313ce567" }, "latest"]).catch(() => "0x")
    ]);

    const parsedName = (decodeStr(nHex) || "Custom Token").trim().slice(0, 100);
    const parsedSym = (decodeStr(sHex) || "TKN").trim().toUpperCase().replace(/[^A-Z0-9_]/g, "").slice(0, 20) || "TKN";
    const rawDec = dHex && dHex !== "0x" ? parseInt(dHex, 16) : 18;
    const parsedDec = Number.isFinite(rawDec) && rawDec >= 0 && rawDec <= 36 ? rawDec : 18;

    document.getElementById("lpName").innerText = parsedName;
    document.getElementById("lpSym").innerText = parsedSym;
    document.getElementById("lpDec").innerText = String(parsedDec);
    if (preview) preview.classList.remove("hidden");

    lastInspectedListToken = {
      address: addr,
      name: parsedName,
      symbol: parsedSym,
      decimals: parsedDec,
      chainKey: activeNetKey
    };

    // Check on-chain listing status if ListingFee contract is deployed on active chain
    let statusNote = "Smart contract verified on-chain. Ready to list!";
    let statusTone = "text-xs text-center text-emerald-400 font-bold";
    if (/^0x[a-fA-F0-9]{40}$/.test(cfg.listing) && await hasContractCodeCached(cfg.listing)) {
      const listedHex = await rpcRequest("eth_call", [
        { to: cfg.listing, data: "0xe69ec653" + padHex32(addr.toLowerCase().replace("0x", "")) },
        "latest"
      ]).catch(() => "0x");
      const alreadyListed = listedHex && listedHex !== "0x" && BigInt(listedHex) !== 0n;
      const pausedHex = await rpcRequest("eth_call", [{ to: cfg.listing, data: "0xb187bd26" }, "latest"]).catch(() => "0x");
      const isContractPaused = pausedHex && pausedHex !== "0x" && BigInt(pausedHex) !== 0n;

      if (isContractPaused) {
        statusNote = "Notice: Token listing contract is currently paused by the administrator.";
        statusTone = "text-xs text-center text-amber-300 font-bold";
      } else if (alreadyListed) {
        statusNote = "Notice: This token address is already registered in HimexSwapListingFee on-chain.";
        statusTone = "text-xs text-center text-amber-300 font-bold";
      }
    }
    setListMsg(statusNote, statusTone);
    return lastInspectedListToken;
  } catch (err) {
    lastInspectedListToken = null;
    if (preview) preview.classList.add("hidden");
    setListMsg("RPC error: " + (err?.message || "Inspection failed."), "text-xs text-center text-red-400");
    return null;
  }
}

async function submitListToken() {
  const msg = document.getElementById("listResultMsg");
  const tokenAddr = (document.getElementById("listAddrInput")?.value || "").trim();
  const showMsg = (htmlOrText, cls = "text-xs text-center text-amber-300", isHtml = false) => {
    if (!msg) return;
    if (isHtml) msg.innerHTML = htmlOrText;
    else msg.innerText = htmlOrText;
    msg.className = cls;
    msg.classList.remove("hidden");
  };

  if (!/^0x[a-fA-F0-9]{40}$/.test(tokenAddr)) {
    return showMsg("Enter a valid 42-character 0x token contract address first.", "text-xs text-center text-red-400");
  }
  if (!walletAddress) return connectWeb3Wallet();

  // Auto-inspect if user clicked List directly without clicking Detect first
  let inspected = (lastInspectedListToken && lastInspectedListToken.address.toLowerCase() === tokenAddr.toLowerCase() && lastInspectedListToken.chainKey === activeNetKey)
    ? lastInspectedListToken
    : null;
  if (!inspected) {
    inspected = await inspectListToken();
    if (!inspected) return;
  }

  const tokenName = inspected.name || "Custom Token";
  const tokenSym = (inspected.symbol || "TKN").toUpperCase();
  const tokenDec = inspected.decimals ?? 18;
  const provider = getEvmProvider();

  const registerListedLocally = () => {
    const existingByAddr = TOKENS.find(t => String(t.address || "").toLowerCase() === tokenAddr.toLowerCase());
    if (existingByAddr) {
      if (isOwnerWalletConnected()) existingByAddr.verified = true;
      saveCustomTokenToStorage(existingByAddr);
      populateSwapTokenSelects();
      renderTokensTable();
      return existingByAddr.symbol;
    }

    let safeKey = tokenSym;
    if (!safeKey || safeKey === "NATIVE_HMX" || safeKey === "WHMX" || TOKENS.some(t => t.symbol.toUpperCase() === safeKey)) {
      safeKey = `${safeKey || "TKN"}_${tokenAddr.slice(2, 6).toUpperCase()}`;
    }
    const newTok = {
      symbol: safeKey,
      label: safeKey === tokenSym ? tokenSym : `${tokenSym} (${tokenAddr.slice(0, 6)}...${tokenAddr.slice(-4)})`,
      name: tokenName,
      address: tokenAddr,
      decimals: tokenDec,
      price: PRICES[safeKey] ?? PRICES[tokenSym] ?? 1.0,
      change24h: 0,
      balance: 0,
      verified: isOwnerWalletConnected(),
      isCustom: true
    };
    TOKENS.push(newTok);
    PRICES[safeKey] = newTok.price;
    saveCustomTokenToStorage(newTok);
    populateSwapTokenSelects();
    renderTokensTable();
    return safeKey;
  };

  if (isOwnerWalletConnected() && !provider) {
    registerListedLocally();
    showMsg(`Owner Wallet Verified (${OFFICIAL_OWNER_WALLET}): 0.00 USDT fee exempt! Token ${tokenSym} added locally (connect extension to broadcast on-chain).`, "text-xs text-center text-emerald-400 font-bold");
    return;
  }

  if (!provider) return connectWeb3Wallet();

  const net = NETWORKS[activeNetKey];
  const cfg = getContractConfig();
  const usdtToken = TOKENS.find(t => t.symbol === "USDT");
  try {
    await ensureEvmChain(provider, net);
    const hasListingContract = /^0x[a-fA-F0-9]{40}$/.test(cfg.listing) && await hasContractCodeCached(cfg.listing);
    let txHash = "";
    let effectivePaidUsdt = 0;

    if (hasListingContract) {
      const [pausedHex, listedHex, exemptHex, onChainFeeHex] = await Promise.all([
        rpcRequest("eth_call", [{ to: cfg.listing, data: "0xb187bd26" }, "latest"]).catch(() => "0x"),
        rpcRequest("eth_call", [{ to: cfg.listing, data: "0xe69ec653" + padHex32(tokenAddr.toLowerCase().replace("0x", "")) }, "latest"]).catch(() => "0x"),
        rpcRequest("eth_call", [{ to: cfg.listing, data: "0x3f4218e0" + padHex32(walletAddress.toLowerCase().replace("0x", "")) }, "latest"]).catch(() => "0x"),
        rpcRequest("eth_call", [{ to: cfg.listing, data: "0xa0f918ea" }, "latest"]).catch(() => "0x")
      ]);

      if (pausedHex && pausedHex !== "0x" && BigInt(pausedHex) !== 0n) {
        throw new Error("Token listing contract is currently paused on-chain.");
      }
      if (listedHex && listedHex !== "0x" && BigInt(listedHex) !== 0n) {
        registerListedLocally();
        throw new Error("This token is already listed on HimexSwapListingFee on-chain.");
      }

      const isExemptOnChain = isOwnerWalletConnected() || (exemptHex && exemptHex !== "0x" && BigInt(exemptHex) !== 0n);
      const usdtDec = usdtToken?.decimals || 18;
      const listingFeeWei = (onChainFeeHex && onChainFeeHex !== "0x")
        ? BigInt(onChainFeeHex)
        : toWeiBigInt(String(getEffectiveListingFeeUsdt()), usdtDec);
      const listingFeeUsdt = Number(listingFeeWei) / (10 ** usdtDec);
      const listingFeeStr = listingFeeUsdt.toFixed(2);
      effectivePaidUsdt = isExemptOnChain ? 0 : listingFeeUsdt;

      if (!isExemptOnChain && listingFeeWei > 0n) {
        if (!usdtToken || !/^0x[a-fA-F0-9]{40}$/.test(usdtToken.address || "")) {
          throw new Error("USDT payment token contract is not configured.");
        }
        const usdtBalWei = await fetchErc20BalanceRaw(usdtToken.address, walletAddress);
        if (usdtBalWei < listingFeeWei) {
          throw new Error(`Insufficient USDT balance. You need ${listingFeeStr} USDT (wallet has ${formatWeiToDecimal(usdtBalWei, usdtDec, 4)} USDT).`);
        }
        showMsg(`1/2 Checking USDT allowance (${listingFeeStr} USDT)...`, "text-xs text-center text-yellow-400");
        await ensureErc20Allowance(provider, usdtToken.address, cfg.listing, listingFeeWei, msg, "USDT");
      }

      showMsg(
        isExemptOnChain
          ? `Listing ${tokenSym} with 0.00 USDT Owner Exemption via HIMEX Swap...`
          : `2/2 Paying ${listingFeeStr} USDT & listing ${tokenSym} via HIMEX Swap...`,
        "text-xs text-center text-yellow-400"
      );

      // listToken(address _tokenAddress, string _name, string _symbol, uint8 _decimals) -> 0x3ee615f1
      const encName = encodeAbiStringHex(tokenName);
      const encSym = encodeAbiStringHex(tokenSym);
      const offsetName = 4 * 32;
      const offsetSym = offsetName + encName.byteLen;
      const data =
        "0x3ee615f1" +
        padHex32(tokenAddr.toLowerCase().replace("0x", "")) +
        padHex32(offsetName.toString(16)) +
        padHex32(offsetSym.toString(16)) +
        padHex32(tokenDec.toString(16)) +
        encName.hex +
        encSym.hex;

      const listTx = { from: walletAddress, to: cfg.listing, value: "0x0", data };
      await preflightEstimateGas(listTx, "Token Listing");
      txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [listTx]
      });
    } else if (isOwnerWalletConnected()) {
      registerListedLocally();
      showMsg(`Owner Wallet Verified (${OFFICIAL_OWNER_WALLET}): 0.00 USDT fee exempt! ${tokenSym} ready.`, "text-xs text-center text-emerald-400 font-bold");
      return;
    } else {
      const listingFeeUsdt = getEffectiveListingFeeUsdt();
      const receiver = getEffectiveFeeReceiver();
      if (!usdtToken || !/^0x[a-fA-F0-9]{40}$/.test(usdtToken.address || "")) {
        throw new Error("USDT payment token contract is not configured.");
      }
      const usdtDec = usdtToken.decimals || 18;
      const feeWei = toWeiBigInt(String(listingFeeUsdt), usdtDec);
      const usdtBalWei = await fetchErc20BalanceRaw(usdtToken.address, walletAddress);
      if (usdtBalWei < feeWei) {
        throw new Error(`Insufficient USDT balance. You need ${listingFeeUsdt.toFixed(2)} USDT.`);
      }
      effectivePaidUsdt = listingFeeUsdt;
      showMsg(`Sending ${listingFeeUsdt.toFixed(2)} USDT listing fee to Fee Receiver...`, "text-xs text-center text-yellow-400");
      const transferTx = {
        from: walletAddress,
        to: usdtToken.address,
        data: encodeErc20Transfer(receiver, feeWei)
      };
      await preflightEstimateGas(transferTx, "Listing Fee Transfer");
      txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [transferTx]
      });
    }

    const expUrl = `${net.explorer}/tx/${txHash}`;
    showMsg(
      `<span class="text-cyan-300 font-bold">Listing Tx sent — confirming on-chain... <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`,
      "text-xs text-center",
      true
    );
    const receipt = txHash ? await waitForTxReceipt(txHash) : null;
    if (txHash && !receipt) {
      showMsg(
        `<span class="text-amber-300 font-bold">Listing Tx pending confirmation: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`,
        "text-xs text-center",
        true
      );
      return;
    }

    registerListedLocally();
    showMsg(
      `<span class="text-emerald-400 font-bold">Token Listed On-Chain! Tx: <a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a></span>`,
      "text-xs text-center",
      true
    );
    saveLocalTx({
      title: `Token Listing (${effectivePaidUsdt === 0 ? "0 USDT Owner" : `${effectivePaidUsdt.toFixed(2)} USDT`}): ${tokenSym}`,
      subtitle: `Listed ${tokenAddr.slice(0, 10)}...`,
      txHash,
      explorerUrl: expUrl
    });

    // Best-effort backend DB sync so newly listed token appears across Explorer & users
    const apiBase = localStorage.getItem("tataswap_api_url") || (window.location.protocol.startsWith("http") ? "" : null);
    if (apiBase !== null && txHash) {
      fetch(`${apiBase}/api/events/token-listed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenAddress: tokenAddr,
          name: tokenName,
          symbol: tokenSym,
          decimals: tokenDec,
          listedBy: walletAddress,
          feePaid: effectivePaidUsdt,
          feeReceiver: getEffectiveFeeReceiver(),
          txHash,
          chain: activeNetKey
        })
      }).catch(() => {});
    }

    await refreshBalance();
  } catch (err) {
    showMsg("Listing Tx Error: " + (err?.message || "Unknown error"), "text-xs text-center text-red-400");
  }
}

function formatUsd(val) {
  const n = Number(val) || 0;
  return n < 1 ? n.toFixed(4) : n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function renderLivePriceCards() {
  const symbols = ["ETH", "BNB", "POL", "CORE", "HMX"];
  const html = symbols.map(sym => {
    const p = PRICES[sym] || 0;
    const chg = CHANGES_24H[sym] || 0;
    const chgColor = chg >= 0 ? "text-emerald-400" : "text-red-400";
    const sign = chg >= 0 ? "+" : "";
    return `
      <div class="card-darker rounded-xl p-2.5 flex flex-col justify-between">
        <div class="flex justify-between items-center">
          <span class="font-extrabold text-white">${sym}</span>
          <span class="${chgColor} font-bold">${sign}${chg.toFixed(2)}%</span>
        </div>
        <div class="text-sm font-black text-yellow-400 mt-1">$${formatUsd(p)}</div>
      </div>
    `;
  }).join("");

  const swapTicker = document.getElementById("swapLiveTicker");
  if (swapTicker) swapTicker.innerHTML = html;
  const homeTicker = document.getElementById("homeLivePrices");
  if (homeTicker) homeTicker.innerHTML = html;
}

async function refreshLivePrices() {
  let updated = false;
  const savedApi = localStorage.getItem("tataswap_api_url");
  const apiBase = savedApi || (window.location.protocol.startsWith("http") ? "" : null);

  // 1. Try Backend /api/prices
  if (apiBase !== null) {
    try {
      const res = await fetch(`${apiBase}/api/prices`);
      if (res.ok) {
        const data = await res.json();
        if (data?.prices && (data.prices.ETH?.usd || data.prices.BNB?.usd)) {
          for (const [sym, info] of Object.entries(data.prices)) {
            if (info?.usd) {
              PRICES[sym] = Number(info.usd);
              CHANGES_24H[sym] = Number(info.change24h || 0);
              updated = true;
            }
          }
        }
      }
    } catch {}
  }

  // 2. Direct Binance Public Market Data API (Works directly in browser without CORS/API key)
  if (!updated) {
    try {
      const binRes = await fetch(
        "https://data-api.binance.vision/api/v3/ticker/24hr?symbols=" +
          encodeURIComponent(JSON.stringify(["ETHUSDT", "BNBUSDT", "POLUSDT", "BTCUSDT", "CAKEUSDT"]))
      );
      if (binRes.ok) {
        const rows = await binRes.json();
        const mapSym = { ETHUSDT: "ETH", BNBUSDT: "BNB", POLUSDT: "POL", BTCUSDT: "BTCB", CAKEUSDT: "CAKE" };
        if (Array.isArray(rows)) {
          for (const row of rows) {
            const sym = mapSym[row.symbol];
            const usd = parseFloat(row.lastPrice);
            if (sym && usd > 0) {
              PRICES[sym] = usd;
              CHANGES_24H[sym] = parseFloat(row.priceChangePercent || "0");
              updated = true;
            }
          }
        }
      }
    } catch {}
  }

  // 3. Direct CoinGecko & CryptoCompare fallback (also fills CORE, BTCB, CAKE)
  if (!updated || !CHANGES_24H.CORE) {
    try {
      const cgRes = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,polygon-ecosystem-token,matic-network,coredaoorg,tether,bitcoin,pancakeswap-token&vs_currencies=usd&include_24hr_change=true"
      );
      if (cgRes.ok) {
        const cg = await cgRes.json();
        if (!updated && cg.ethereum?.usd) { PRICES.ETH = cg.ethereum.usd; CHANGES_24H.ETH = cg.ethereum.usd_24h_change || 0; updated = true; }
        if (!updated && cg.binancecoin?.usd) { PRICES.BNB = cg.binancecoin.usd; CHANGES_24H.BNB = cg.binancecoin.usd_24h_change || 0; updated = true; }
        const pol = cg["polygon-ecosystem-token"] || cg["matic-network"];
        if (!updated && pol?.usd) { PRICES.POL = pol.usd; CHANGES_24H.POL = pol.usd_24h_change || 0; updated = true; }
        if (cg.coredaoorg?.usd) { PRICES.CORE = cg.coredaoorg.usd; CHANGES_24H.CORE = cg.coredaoorg.usd_24h_change || 0; updated = true; }
        if (cg.tether?.usd) { PRICES.USDT = cg.tether.usd; CHANGES_24H.USDT = cg.tether.usd_24h_change || 0; }
        if (!CHANGES_24H.BTCB && cg.bitcoin?.usd) { PRICES.BTCB = cg.bitcoin.usd; CHANGES_24H.BTCB = cg.bitcoin.usd_24h_change || 0; }
        if (!CHANGES_24H.CAKE && cg["pancakeswap-token"]?.usd) { PRICES.CAKE = cg["pancakeswap-token"].usd; CHANGES_24H.CAKE = cg["pancakeswap-token"].usd_24h_change || 0; }
      }
    } catch {}
  }

  if (updated) {
    PRICES.NATIVE_HMX = PRICES.HMX;
    PRICES.WHMX = PRICES.HMX;
    CHANGES_24H.NATIVE_HMX = CHANGES_24H.HMX;
    CHANGES_24H.WHMX = CHANGES_24H.HMX;
    TOKENS = TOKENS.map(t => ({
      ...t,
      price: PRICES[t.symbol] ?? t.price,
      change24h: CHANGES_24H[t.symbol] ?? t.change24h ?? 0
    }));
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const badge = document.getElementById("priceFeedBadge");
    if (badge) badge.innerText = `● Live • ${timeStr}`;
    const dashStatus = document.getElementById("dashPriceStatus");
    if (dashStatus) dashStatus.innerText = `Live Market Feed • Updated ${timeStr}`;
  }

  renderLivePriceCards();
  recalcSwap();
  renderTokensTable();
  renderPortfolioHoldings();
}

function renderTokensTable() {
  const q = (document.getElementById("exploreSearch").value || "").toLowerCase();
  const tbody = document.getElementById("exploreTableBody");
  const rows = TOKENS.filter(t => t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q) || (t.label || "").toLowerCase().includes(q) || t.address.toLowerCase().includes(q));
  tbody.innerHTML = rows.map(t => {
    const chg = Number(t.change24h || 0);
    const chgClass = chg >= 0 ? "text-emerald-400" : "text-red-400";
    const sign = chg >= 0 ? "+" : "";
    const addrText = t.address === "NATIVE"
      ? "Native Gas Coin"
      : (/^0x[a-fA-F0-9]{40}$/.test(t.address) ? `${t.address.slice(0, 8)}...${t.address.slice(-6)}` : "Not Configured");
    return `
      <tr class="hover:bg-[#1a2234]/60">
        <td class="p-4 font-bold text-white">${escapeHtml(getTokenDisplayLabel(t.symbol))} <span class="text-gray-400 font-normal">${escapeHtml(t.name)}</span></td>
        <td class="p-4 font-mono text-gray-400">${addrText}</td>
        <td class="p-4 font-bold">$${formatUsd(t.price)} <span class="ml-1 text-[10px] ${chgClass}">(${sign}${chg.toFixed(2)}%)</span></td>
        <td class="p-4"><span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">${t.verified ? "Verified" : "Unverified"}</span></td>
        <td class="p-4"><button onclick="viewToken('${t.symbol}')" class="text-yellow-400 font-bold hover:underline">Details</button></td>
      </tr>
    `;
  }).join("");
}

let selectedDetailSymbol = "BNB";

function viewToken(sym) {
  const t = TOKENS.find(x => x.symbol === sym);
  if (!t) return;
  selectedDetailSymbol = t.symbol;
  document.getElementById("detailTitle").innerText = `${t.name} (${getTokenDisplayLabel(t.symbol)})`;
  document.getElementById("detailAddress").innerText = t.address === "NATIVE" ? "Native Coin (Chain 810161)" : (t.address || "Configure WHMX.sol in Admin -> Contracts");
  document.getElementById("detailPrice").innerText = `$${formatUsd(t.price)}`;
  openPage("details");
}

function tradeDetailToken() {
  populateSwapTokenSelects();
  const inEl = document.getElementById("swapInToken");
  const outEl = document.getElementById("swapOutToken");
  if (inEl && outEl && selectedDetailSymbol) {
    if (outEl.value === selectedDetailSymbol) {
      outEl.value = inEl.value === selectedDetailSymbol ? (selectedDetailSymbol === "USDT" ? "BNB" : "USDT") : inEl.value;
    }
    inEl.value = selectedDetailSymbol;
  }
  openPage("swap");
  loadSwapOhlcChart(true);
}

function addLiqDetailToken() {
  populateSwapTokenSelects();
  const aEl = document.getElementById("addLiqTokenA");
  const bEl = document.getElementById("addLiqTokenB");
  if (aEl && bEl && selectedDetailSymbol) {
    if (bEl.value === selectedDetailSymbol) {
      bEl.value = aEl.value === selectedDetailSymbol ? (selectedDetailSymbol === "USDT" ? "BNB" : "USDT") : aEl.value;
    }
    aEl.value = selectedDetailSymbol;
  }
  openPage("add-liq");
}

// --- D3.JS HISTORICAL OHLC PRICE CHART FOR SWAP ---
const chartState = {
  interval: "1h",
  mode: "candles", // "candles" | "area"
  base: "BNB",
  quote: "USDT",
  source: "binance",
  candles: [],
  changePercent: 0,
  high: 0,
  low: 0,
  currentPrice: 0,
  lastPairKey: "",
  fetchSeq: 0
};

function formatChartPrice(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n === 0) return "0.00";
  if (n >= 1000) return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(4);
  if (n >= 0.01) return n.toFixed(5);
  return n.toPrecision(4);
}

function formatChartTime(ts, interval) {
  const d = new Date(ts);
  if (interval === "1d") {
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  }
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function updateOhlcReadout(candle) {
  if (!candle) return;
  const setText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.innerText = txt;
  };
  setText("ohlcOpen", formatChartPrice(candle.open));
  setText("ohlcHigh", formatChartPrice(candle.high));
  setText("ohlcLow", formatChartPrice(candle.low));
  setText("ohlcClose", formatChartPrice(candle.close));
  const vol = Number(candle.volume || 0);
  setText("ohlcVol", vol >= 1000 ? `${(vol / 1000).toFixed(1)}K` : vol.toFixed(1));
  setText("ohlcTime", formatChartTime(candle.timestamp, chartState.interval));
}

function setChartInterval(iv) {
  chartState.interval = iv;
  document.querySelectorAll(".chart-iv-btn").forEach(btn => {
    const active = btn.dataset.interval === iv;
    btn.className = active
      ? "chart-iv-btn px-2.5 py-1 rounded-lg bg-yellow-400 text-black"
      : "chart-iv-btn px-2.5 py-1 rounded-lg text-gray-400 hover:text-white";
  });
  loadSwapOhlcChart(true);
}

function setChartMode(mode) {
  chartState.mode = mode;
  document.querySelectorAll(".chart-mode-btn").forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.className = active
      ? "chart-mode-btn px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300"
      : "chart-mode-btn px-2.5 py-1 rounded-lg text-gray-400 hover:text-white";
  });
  renderSwapD3Chart();
}

async function ensureD3Loaded() {
  if (window.d3) return window.d3;
  try {
    const mod = await import("https://cdn.jsdelivr.net/npm/d3@7/+esm");
    window.d3 = mod;
    return mod;
  } catch {
    return null;
  }
}

async function fetchDirectBinanceFallbackOhlc(base, quote, interval, limit = 48) {
  const norm = (s) => ({ BTCB: "BTC", WBTC: "BTC", WETH: "ETH", WBNB: "BNB", MATIC: "POL", NATIVE_HMX: "HMX", WHMX: "HMX", NATIVE_TATA: "HMX", WTATA: "HMX", TATA: "HMX" }[s] || s);
  const b = norm(base);
  const q = norm(quote);
  const stepMs = { "15m": 900000, "1h": 3600000, "4h": 14400000, "1d": 86400000 }[interval] || 3600000;
  const binMap = { ETH: "ETHUSDT", BNB: "BNBUSDT", POL: "POLUSDT", BTC: "BTCUSDT", CAKE: "CAKEUSDT" };

  const fetchKlines = async (sym) => {
    if (sym === "USDT" || sym === "USDC") {
      const now = Math.floor(Date.now() / stepMs) * stepMs;
      return Array.from({ length: limit }, (_, i) => ({
        timestamp: now - (limit - 1 - i) * stepMs,
        open: 1, high: 1, low: 1, close: 1, volume: 120000
      }));
    }
    if (binMap[sym]) {
      const r = await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${binMap[sym]}&interval=${interval}&limit=${limit}`);
      if (r.ok) {
        const rows = await r.json();
        return rows.map(k => ({
          timestamp: Number(k[0]),
          open: parseFloat(k[1]),
          high: parseFloat(k[2]),
          low: parseFloat(k[3]),
          close: parseFloat(k[4]),
          volume: parseFloat(k[5]) || 0
        }));
      }
    }
    const spot = PRICES[sym] || PRICES[base] || 1.45;
    const now = Math.floor(Date.now() / stepMs) * stepMs;
    const candles = [];
    for (let i = 0; i < limit; i++) {
      const wave = Math.sin(i * 0.4) * 0.012 + Math.cos(i * 0.17) * 0.008;
      const open = i === 0 ? spot * 0.97 : candles[i - 1].close;
      const close = i === limit - 1 ? spot : spot * (0.97 + (0.03 * (i + 1)) / limit) * (1 + wave);
      const pad = Math.abs(close - open) + spot * 0.004;
      candles.push({
        timestamp: now - (limit - 1 - i) * stepMs,
        open, high: Math.max(open, close) + pad * 0.5, low: Math.max(0.000001, Math.min(open, close) - pad * 0.5), close,
        volume: 15000 + (i % 7) * 2200
      });
    }
    return candles;
  };

  const [bList, qList] = await Promise.all([fetchKlines(b), fetchKlines(q)]);
  const len = Math.min(bList.length, qList.length);
  const candles = [];
  for (let i = 0; i < len; i++) {
    const bc = bList[bList.length - len + i];
    const qc = qList[qList.length - len + i];
    const open = bc.open / (qc.open || 1);
    const close = bc.close / (qc.close || 1);
    candles.push({
      timestamp: bc.timestamp,
      open,
      high: Math.max(open, close, bc.high / (qc.low || qc.close || 1)),
      low: Math.min(open, close, bc.low / (qc.high || qc.close || 1)),
      close,
      volume: bc.volume
    });
  }
  const first = candles[0];
  const last = candles[candles.length - 1];
  return {
    pair: `${base}/${quote}`,
    base,
    quote,
    interval,
    source: binMap[b] ? "binance_direct" : "protocol_pool",
    currentPrice: last ? last.close : 0,
    changePercent: first && first.open > 0 ? ((last.close - first.open) / first.open) * 100 : 0,
    high: Math.max(...candles.map(c => c.high)),
    low: Math.min(...candles.map(c => c.low)),
    candles
  };
}

async function loadSwapOhlcChart(force = false) {
  const inEl = document.getElementById("swapInToken");
  const outEl = document.getElementById("swapOutToken");
  if (!inEl || !outEl) return;

  const rawBase = inEl.value;
  const rawQuote = outEl.value;
  const base = (rawBase === "NATIVE_HMX" || rawBase === "WHMX" || rawBase === "NATIVE_TATA" || rawBase === "WTATA") ? "HMX" : rawBase;
  const quote = (rawQuote === "NATIVE_HMX" || rawQuote === "WHMX" || rawQuote === "NATIVE_TATA" || rawQuote === "WTATA") ? "HMX" : rawQuote;
  const pairKey = `${rawBase}_${rawQuote}_${chartState.interval}`;
  if (!force && chartState.lastPairKey === pairKey && chartState.candles.length > 0) {
    renderSwapD3Chart();
    return;
  }

  chartState.lastPairKey = pairKey;
  chartState.base = rawBase;
  chartState.quote = rawQuote;
  const seq = ++chartState.fetchSeq;

  const loadingEl = document.getElementById("chartLoadingState");
  if (loadingEl) loadingEl.classList.remove("hidden");

  const savedApi = localStorage.getItem("tataswap_api_url");
  const apiBase = savedApi || (window.location.protocol.startsWith("http") ? "" : "https://himexswap.onrender.com");

  let payload = null;
  try {
    const res = await fetch(
      `${apiBase}/api/market/ohlc?base=${encodeURIComponent(base)}&quote=${encodeURIComponent(quote)}&interval=${encodeURIComponent(chartState.interval)}&limit=48`
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.candles) && data.candles.length > 0) {
        payload = data;
      }
    }
  } catch {}

  if (!payload) {
    try {
      payload = await fetchDirectBinanceFallbackOhlc(base, quote, chartState.interval, 48);
    } catch {}
  }

  if (seq !== chartState.fetchSeq) return;
  if (loadingEl) loadingEl.classList.add("hidden");
  if (!payload || !payload.candles?.length) return;

  chartState.candles = payload.candles;
  chartState.source = payload.source || "backend";
  chartState.currentPrice = Number(payload.currentPrice || payload.candles[payload.candles.length - 1].close || 0);
  chartState.changePercent = Number(payload.changePercent || 0);
  chartState.high = Number(payload.high || 0);
  chartState.low = Number(payload.low || 0);

  const titleEl = document.getElementById("chartPairTitle");
  const rateEl = document.getElementById("chartPairRate");
  const quoteLblEl = document.getElementById("chartPairQuoteLabel");
  const chgEl = document.getElementById("chartPairChange");
  const srcEl = document.getElementById("chartSourceBadge");
  const hlEl = document.getElementById("chartHighLow");

  if (titleEl) titleEl.innerText = `${getTokenShortSymbol(rawBase)} / ${getTokenShortSymbol(rawQuote)}`;
  if (rateEl) rateEl.innerText = formatChartPrice(chartState.currentPrice);
  if (quoteLblEl) quoteLblEl.innerText = `${getTokenShortSymbol(rawQuote)} per ${getTokenShortSymbol(rawBase)}`;
  if (hlEl) hlEl.innerText = `H: ${formatChartPrice(chartState.high)} • L: ${formatChartPrice(chartState.low)}`;
  if (chgEl) {
    const pos = chartState.changePercent >= 0;
    chgEl.innerText = `${pos ? "+" : ""}${chartState.changePercent.toFixed(2)}%`;
    chgEl.className = pos
      ? "px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold"
      : "px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[11px] font-bold";
  }
  if (srcEl) {
    const labelMap = {
      binance: "Backend • Binance OHLC",
      cryptocompare: "Backend • CryptoCompare",
      coingecko: "Backend • CoinGecko",
      protocol_pool: "Protocol Pool Feed",
      binance_direct: "Binance Klines",
      peg: "Stable Peg",
      parity: "1:1 Parity"
    };
    srcEl.innerText = labelMap[chartState.source] || `Backend • ${chartState.source}`;
  }

  updateOhlcReadout(chartState.candles[chartState.candles.length - 1]);
  await renderSwapD3Chart();
}

async function renderSwapD3Chart() {
  const container = document.getElementById("swapD3Chart");
  if (!container) return;
  const d3 = await ensureD3Loaded();
  if (!d3 || !chartState.candles.length) return;

  const data = chartState.candles;
  const rect = container.getBoundingClientRect();
  const width = Math.max(300, Math.floor(rect.width || 600));
  const height = Math.max(260, Math.floor(rect.height || 320));
  const margin = { top: 14, right: 64, bottom: 26, left: 10 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  d3.select(container).selectAll("*").remove();

  const svg = d3.select(container)
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .style("display", "block");

  const defs = svg.append("defs");
  const isPositive = chartState.changePercent >= 0;
  const accentColor = isPositive ? "#10b981" : "#ef4444";

  const areaGrad = defs.append("linearGradient")
    .attr("id", "himexSwapAreaGrad")
    .attr("x1", "0%").attr("y1", "0%")
    .attr("x2", "0%").attr("y2", "100%");
  areaGrad.append("stop").attr("offset", "0%").attr("stop-color", accentColor).attr("stop-opacity", 0.35);
  areaGrad.append("stop").attr("offset", "100%").attr("stop-color", accentColor).attr("stop-opacity", 0.02);

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const xBand = d3.scaleBand()
    .domain(data.map((_, i) => i))
    .range([0, innerW])
    .padding(0.28);

  const minPrice = d3.min(data, d => d.low);
  const maxPrice = d3.max(data, d => d.high);
  const pad = Math.max((maxPrice - minPrice) * 0.14, maxPrice * 0.004, 0.000001);

  const yPrice = d3.scaleLinear()
    .domain([Math.max(0, minPrice - pad * 1.4), maxPrice + pad])
    .range([innerH, 0]);

  const maxVol = d3.max(data, d => Number(d.volume || 0)) || 1;
  const yVol = d3.scaleLinear()
    .domain([0, maxVol])
    .range([innerH, innerH * 0.80]);

  // Gridlines
  g.append("g")
    .call(d3.axisRight(yPrice).ticks(5).tickSize(-innerW).tickFormat(""))
    .attr("transform", `translate(${innerW},0)`)
    .call(ax => ax.select(".domain").remove())
    .call(ax => ax.selectAll("line").attr("stroke", "#1e293b").attr("stroke-dasharray", "3,3"));

  // Price Y Axis (Right)
  g.append("g")
    .attr("transform", `translate(${innerW},0)`)
    .call(d3.axisRight(yPrice).ticks(5).tickFormat(d => formatChartPrice(d)))
    .call(ax => ax.select(".domain").remove())
    .call(ax => ax.selectAll("line").remove())
    .call(ax => ax.selectAll("text").attr("fill", "#94a3b8").style("font-size", "10px").style("font-family", "monospace"));

  // Time X Axis (Bottom)
  const tickStep = Math.max(1, Math.floor(data.length / 5));
  const xTicks = data.map((_, i) => i).filter(i => i % tickStep === 0 || i === data.length - 1);
  g.append("g")
    .attr("transform", `translate(0,${innerH})`)
    .call(d3.axisBottom(xBand).tickValues(xTicks).tickFormat(i => {
      const ts = data[i]?.timestamp;
      if (!ts) return "";
      const d = new Date(ts);
      return chartState.interval === "1d"
        ? d.toLocaleDateString([], { month: "short", day: "numeric" })
        : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }))
    .call(ax => ax.select(".domain").attr("stroke", "#1e293b"))
    .call(ax => ax.selectAll("line").attr("stroke", "#1e293b"))
    .call(ax => ax.selectAll("text").attr("fill", "#94a3b8").style("font-size", "10px"));

  // Volume Histogram
  g.append("g")
    .selectAll("rect")
    .data(data)
    .enter()
    .append("rect")
    .attr("x", (_, i) => xBand(i))
    .attr("y", d => yVol(Number(d.volume || 0)))
    .attr("width", xBand.bandwidth())
    .attr("height", d => Math.max(1, innerH - yVol(Number(d.volume || 0))))
    .attr("fill", d => d.close >= d.open ? "rgba(16,185,129,0.18)" : "rgba(239,68,68,0.18)")
    .attr("rx", 1);

  if (chartState.mode === "area") {
    const areaGen = d3.area()
      .x((_, i) => xBand(i) + xBand.bandwidth() / 2)
      .y0(innerH)
      .y1(d => yPrice(d.close))
      .curve(d3.curveMonotoneX);

    const lineGen = d3.line()
      .x((_, i) => xBand(i) + xBand.bandwidth() / 2)
      .y(d => yPrice(d.close))
      .curve(d3.curveMonotoneX);

    g.append("path")
      .datum(data)
      .attr("fill", "url(#himexSwapAreaGrad)")
      .attr("d", areaGen);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", accentColor)
      .attr("stroke-width", 2.2)
      .attr("d", lineGen);
  } else {
    // Candlesticks (wicks + bodies)
    const candleGroup = g.selectAll(".ohlc-candle")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "ohlc-candle");

    candleGroup.append("line")
      .attr("x1", (_, i) => xBand(i) + xBand.bandwidth() / 2)
      .attr("x2", (_, i) => xBand(i) + xBand.bandwidth() / 2)
      .attr("y1", d => yPrice(d.high))
      .attr("y2", d => yPrice(d.low))
      .attr("stroke", d => d.close >= d.open ? "#10b981" : "#ef4444")
      .attr("stroke-width", 1.3);

    candleGroup.append("rect")
      .attr("x", (_, i) => xBand(i))
      .attr("y", d => yPrice(Math.max(d.open, d.close)))
      .attr("width", Math.max(2, xBand.bandwidth()))
      .attr("height", d => Math.max(2, Math.abs(yPrice(d.open) - yPrice(d.close))))
      .attr("fill", d => d.close >= d.open ? "#10b981" : "#ef4444")
      .attr("rx", 1.2);
  }

  // Latest Close Price Dashed Reference Line
  const lastCandle = data[data.length - 1];
  if (lastCandle) {
    const lastY = yPrice(lastCandle.close);
    g.append("line")
      .attr("x1", 0).attr("x2", innerW)
      .attr("y1", lastY).attr("y2", lastY)
      .attr("stroke", "#f0b90b")
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "4,4")
      .attr("opacity", 0.75);
  }

  // Interactive Crosshair
  const focus = g.append("g").style("display", "none");
  const vLine = focus.append("line")
    .attr("y1", 0).attr("y2", innerH)
    .attr("stroke", "#94a3b8").attr("stroke-width", 1).attr("stroke-dasharray", "3,3");
  const hLine = focus.append("line")
    .attr("x1", 0).attr("x2", innerW)
    .attr("stroke", "#94a3b8").attr("stroke-width", 1).attr("stroke-dasharray", "3,3");
  const focusDot = focus.append("circle")
    .attr("r", 4).attr("fill", "#f0b90b").attr("stroke", "#090c12").attr("stroke-width", 1.5);

  const tooltip = document.getElementById("swapChartTooltip");
  const stepWidth = innerW / Math.max(1, data.length);

  g.append("rect")
    .attr("width", innerW)
    .attr("height", innerH)
    .attr("fill", "transparent")
    .style("cursor", "crosshair")
    .on("mouseenter", () => focus.style("display", null))
    .on("mouseleave", () => {
      focus.style("display", "none");
      if (tooltip) tooltip.classList.add("hidden");
      if (data.length) updateOhlcReadout(data[data.length - 1]);
    })
    .on("mousemove touchmove", function (event) {
      const [mx] = d3.pointer(event, this);
      const idx = Math.max(0, Math.min(data.length - 1, Math.floor(mx / stepWidth)));
      const d = data[idx];
      if (!d) return;
      const cx = xBand(idx) + xBand.bandwidth() / 2;
      const cy = yPrice(d.close);
      focus.style("display", null);
      vLine.attr("x1", cx).attr("x2", cx);
      hLine.attr("y1", cy).attr("y2", cy);
      focusDot.attr("cx", cx).attr("cy", cy);
      updateOhlcReadout(d);

      if (tooltip) {
        const up = d.close >= d.open;
        tooltip.innerHTML = `
          <div class="text-gray-400 mb-0.5">${formatChartTime(d.timestamp, chartState.interval)}</div>
          <div class="${up ? "text-emerald-400" : "text-red-400"} font-bold">
            O ${formatChartPrice(d.open)} • C ${formatChartPrice(d.close)}
          </div>
          <div class="text-gray-300">H ${formatChartPrice(d.high)} • L ${formatChartPrice(d.low)}</div>
        `;
        tooltip.classList.remove("hidden");
      }
    });
}

window.addEventListener("resize", () => {
  if (chartState.candles.length > 0 && !document.getElementById("page-swap")?.classList.contains("hidden")) {
    renderSwapD3Chart();
  }
});

function applyUrlActionParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const page = (params.get("page") || "").trim();
    const resolveSym = (val) => {
      const clean = String(val || "").trim();
      if (!clean) return "";
      const bySym = TOKENS.find(t => t.symbol.toLowerCase() === clean.toLowerCase());
      if (bySym) return bySym.symbol;
      const byAddr = TOKENS.find(t => String(t.address || "").toLowerCase() === clean.toLowerCase());
      return byAddr ? byAddr.symbol : clean;
    };

    if (page === "swap") {
      const sIn = resolveSym(params.get("tokenIn"));
      const sOut = resolveSym(params.get("tokenOut"));
      const amt = params.get("amount");
      const inEl = document.getElementById("swapInToken");
      const outEl = document.getElementById("swapOutToken");
      const amtEl = document.getElementById("swapAmountIn");
      if (inEl && sIn && [...inEl.options].some(o => o.value === sIn)) inEl.value = sIn;
      if (outEl && sOut && [...outEl.options].some(o => o.value === sOut)) outEl.value = sOut;
      if (amtEl && amt && Number(amt) > 0) amtEl.value = amt;
      openPage("swap");
      recalcSwap();
    } else if (page === "add-liq") {
      const poolOverride = (params.get("pool") || "").trim();
      if (poolOverride) selectedLiquidityPoolOverride = poolOverride;
      const sA = resolveSym(params.get("tokenA"));
      const sB = resolveSym(params.get("tokenB"));
      const fee = params.get("fee");
      const amtA = params.get("amountA");
      const aEl = document.getElementById("addLiqTokenA");
      const bEl = document.getElementById("addLiqTokenB");
      const fEl = document.getElementById("addLiqFeeTier");
      const amtEl = document.getElementById("addLiqAmtA");
      if (aEl && sA && [...aEl.options].some(o => o.value === sA)) aEl.value = sA;
      if (bEl && sB && [...bEl.options].some(o => o.value === sB)) bEl.value = sB;
      if (fEl && fee && [...fEl.options].some(o => o.value === fee)) fEl.value = fee;
      if (amtEl && amtA && Number(amtA) > 0) amtEl.value = amtA;
      openPage("add-liq");
    } else if (page === "remove-liq") {
      const poolOverride = (params.get("pool") || "").trim();
      if (poolOverride) selectedLiquidityPoolOverride = poolOverride;
      const sA = resolveSym(params.get("tokenA"));
      const sB = resolveSym(params.get("tokenB"));
      const fee = params.get("fee");
      const pct = params.get("pct");
      const aEl = document.getElementById("remLiqTokenA");
      const bEl = document.getElementById("remLiqTokenB");
      const fEl = document.getElementById("remLiqFeeTier");
      if (aEl && sA && [...aEl.options].some(o => o.value === sA)) aEl.value = sA;
      if (bEl && sB && [...bEl.options].some(o => o.value === sB)) bEl.value = sB;
      if (fEl && fee && [...fEl.options].some(o => o.value === fee)) fEl.value = fee;
      openPage("remove-liq");
      if (pct && Number(pct) > 0) setRemLiqPct(Math.min(100, Math.max(1, Math.round(Number(pct)))));
    } else if (page === "create-pool") {
      const sA = resolveSym(params.get("tokenA"));
      const sB = resolveSym(params.get("tokenB"));
      const fee = params.get("fee");
      if (sA) cpState.tokenA = sA;
      if (sB) cpState.tokenB = sB;
      if (fee && Number(fee) > 0) cpState.feeTier = Number(fee);
      openPage("create-pool");
    } else if (page === "listing") {
      const tokenAddr = (params.get("tokenAddress") || params.get("address") || "").trim();
      const listInput = document.getElementById("listAddrInput");
      if (listInput && /^0x[a-fA-F0-9]{40}$/.test(tokenAddr)) {
        listInput.value = tokenAddr;
        onListAddrInputChange();
      }
      openPage("listing");
      if (/^0x[a-fA-F0-9]{40}$/.test(tokenAddr)) {
        inspectListToken().catch(() => {});
      }
    } else if (page && document.getElementById("page-" + page)) {
      openPage(page);
    }
  } catch (e) {
    console.warn("applyUrlActionParams skipped:", e?.message);
  }
}

window.addEventListener("load", async () => {
  await verifyLiveWalletSessionOnStartup();
  populateSwapTokenSelects();
  initBridgeUi();
  updateWalletHeaderUi();
  applyEffectiveFeeUi();
  const hash = window.location.hash.replace("#", "");
  if (hash && document.getElementById("page-" + hash)) openPage(hash);
  applyUrlActionParams();
  renderLivePriceCards();
  renderCreatePoolUi();
  renderOnChainPools();
  scanPublicOnChainPools(false).catch(() => {});
  refreshBlock();
  recalcSwap();
  loadSwapOhlcChart(false);
  renderTokensTable();
  renderPortfolioHoldings();
  renderLocalHistory();
  refreshLivePrices();
  syncFromBackend();
  if (walletAddress) refreshBalance();

  // Delayed EIP-6963 re-scans & ?autoConnect=1 flow (matching useMetaMask.ts)
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  runAutoConnectFromUrl();
  setTimeout(() => {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    runAutoConnectFromUrl();
  }, 350);
  setTimeout(() => {
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    runAutoConnectFromUrl();
    if (walletAddress && walletMode === "injected") {
      const prov = getEvmProvider();
      if (prov) attachProviderEvents(prov);
    }
  }, 1200);

  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((evt) => {
    window.addEventListener(evt, touchWalletActivity, { passive: true });
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      checkAutoDisconnectTimer();
      touchWalletActivity();
    }
  });
  setInterval(checkAutoDisconnectTimer, 60000);

  setInterval(refreshLivePrices, 25000);
  setInterval(() => {
    if (!document.getElementById("page-swap")?.classList.contains("hidden")) {
      loadSwapOhlcChart(true);
    }
  }, 45000);
});

// ==========================================
// CROSS-CHAIN BRIDGE & SWAP ENGINE
// ==========================================
const BRIDGE_CHAIN_TOKENS = {
  himex: [
    { symbol: "HMX", name: "HIMEX Coin (Native)", address: null, isNative: true, decimals: 18 },
    { symbol: "WHMX", name: "Wrapped HMX (ERC-20)", address: OFFICIAL_WHMX_ADDRESS, isNative: false, decimals: 18 },
    { symbol: "USDT", name: "HIMEX Smart Chain USDT", address: OFFICIAL_USDT_TOKEN_ADDRESS, isNative: false, decimals: 18 }
  ],
  bsc_mainnet: [
    { symbol: "BNB", name: "BNB (Native)", address: null, isNative: true, decimals: 18 },
    { symbol: "USDT", name: "Tether USD (BEP-20)", address: "0x55d398326f99059fF775485246999027B3197955", isNative: false, decimals: 18 },
    { symbol: "ETH", name: "Binance-Peg ETH", address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", isNative: false, decimals: 18 },
    { symbol: "BTCB", name: "Binance-Peg Bitcoin", address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", isNative: false, decimals: 18 },
    { symbol: "CAKE", name: "PancakeSwap Token", address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", isNative: false, decimals: 18 }
  ],
  eth_mainnet: [
    { symbol: "ETH", name: "Ethereum (Native)", address: null, isNative: true, decimals: 18 },
    { symbol: "USDT", name: "Tether USD (ERC-20)", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", isNative: false, decimals: 6 }
  ],
  polygon_mainnet: [
    { symbol: "POL", name: "Polygon POL (Native)", address: null, isNative: true, decimals: 18 },
    { symbol: "USDT", name: "Tether USD (Polygon)", address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", isNative: false, decimals: 6 }
  ],
  core_mainnet: [
    { symbol: "CORE", name: "Core DAO (Native)", address: null, isNative: true, decimals: 18 },
    { symbol: "USDT", name: "Tether USD (Core)", address: "0x900101d06A7426441Ae63e9AB3B9b0F63Be145F1", isNative: false, decimals: 6 }
  ]
};

let bridgeConfigCache = {
  feeBps: 10,
  autoRelayerEnabled: false,
  custodyWallet: OFFICIAL_FEE_RECEIVER,
  vaults: {
    himex: OFFICIAL_BRIDGE_VAULT_HIMEX,
    bsc_mainnet: OFFICIAL_FEE_RECEIVER,
    eth_mainnet: OFFICIAL_FEE_RECEIVER,
    polygon_mainnet: OFFICIAL_FEE_RECEIVER,
    core_mainnet: OFFICIAL_FEE_RECEIVER
  }
};

function getApiBaseUrl() {
  const saved = localStorage.getItem("tataswap_api_url");
  if (saved) return saved;
  return window.location.protocol.startsWith("http") ? "" : null;
}

function getBridgePrice(symbol) {
  const s = String(symbol || "").toUpperCase();
  if (s === "WHMX" || s === "HMX" || s === "WTATA" || s === "TATA") return PRICES.HMX || 1.45;
  return PRICES[s] || (s === "USDT" ? 1.0 : 1.0);
}

function updateBridgeRelayerBadge() {
  const badge = document.getElementById("bridgeRelayerBadge");
  if (!badge) return;
  if (bridgeConfigCache.autoRelayerEnabled) {
    badge.innerText = "● Auto-Relayer Live";
    badge.className = "px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold";
  } else {
    badge.innerText = "● RPC Verified Custody";
    badge.className = "px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-bold";
  }
}

function populateBridgeTokens(selectId, chainKey, preferredSymbol) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const list = BRIDGE_CHAIN_TOKENS[chainKey] || BRIDGE_CHAIN_TOKENS.himex;
  const prev = preferredSymbol || sel.value;
  sel.innerHTML = list.map(t => `<option value="${t.symbol}">${t.symbol} — ${t.name}</option>`).join("");
  if (list.some(t => t.symbol === prev)) {
    sel.value = prev;
  } else {
    sel.selectedIndex = 0;
  }
}

function initBridgeUi() {
  const srcSel = document.getElementById("bridgeSourceChain");
  const dstSel = document.getElementById("bridgeDestChain");
  if (!srcSel || !dstSel) return;
  if (srcSel.value === dstSel.value) {
    dstSel.value = srcSel.value === "himex" ? "bsc_mainnet" : "himex";
  }
  populateBridgeTokens("bridgeSourceToken", srcSel.value, document.getElementById("bridgeSourceToken")?.value || "USDT");
  populateBridgeTokens("bridgeDestToken", dstSel.value, document.getElementById("bridgeDestToken")?.value || "HMX");
  const recInput = document.getElementById("bridgeRecipient");
  if (recInput && !recInput.value && walletAddress) recInput.value = walletAddress;
  updateBridgeRelayerBadge();
  recalcBridge();
}

function onBridgeSourceChainChange() {
  const srcSel = document.getElementById("bridgeSourceChain");
  const dstSel = document.getElementById("bridgeDestChain");
  if (!srcSel || !dstSel) return;
  if (srcSel.value === dstSel.value) {
    dstSel.value = srcSel.value === "himex" ? "bsc_mainnet" : "himex";
    populateBridgeTokens("bridgeDestToken", dstSel.value);
  }
  populateBridgeTokens("bridgeSourceToken", srcSel.value);
  recalcBridge();
}

function onBridgeDestChainChange() {
  const srcSel = document.getElementById("bridgeSourceChain");
  const dstSel = document.getElementById("bridgeDestChain");
  if (!srcSel || !dstSel) return;
  if (dstSel.value === srcSel.value) {
    srcSel.value = dstSel.value === "himex" ? "bsc_mainnet" : "himex";
    populateBridgeTokens("bridgeSourceToken", srcSel.value);
  }
  populateBridgeTokens("bridgeDestToken", dstSel.value);
  recalcBridge();
}

function flipBridgeChains() {
  const srcSel = document.getElementById("bridgeSourceChain");
  const dstSel = document.getElementById("bridgeDestChain");
  const srcTok = document.getElementById("bridgeSourceToken")?.value;
  const dstTok = document.getElementById("bridgeDestToken")?.value;
  if (!srcSel || !dstSel) return;
  const tmpChain = srcSel.value;
  srcSel.value = dstSel.value;
  dstSel.value = tmpChain;
  populateBridgeTokens("bridgeSourceToken", srcSel.value, dstTok);
  populateBridgeTokens("bridgeDestToken", dstSel.value, srcTok);
  recalcBridge();
}

function recalcBridge() {
  const srcKey = document.getElementById("bridgeSourceChain")?.value || "bsc_mainnet";
  const dstKey = document.getElementById("bridgeDestChain")?.value || "himex";
  const srcSym = document.getElementById("bridgeSourceToken")?.value || "USDT";
  const dstSym = document.getElementById("bridgeDestToken")?.value || "HMX";
  const amtIn = parseFloat(document.getElementById("bridgeAmountIn")?.value) || 0;

  const srcNet = NETWORKS[srcKey];
  const dstNet = NETWORKS[dstKey];
  const srcBadge = document.getElementById("bridgeSourceChainBadge");
  const dstBadge = document.getElementById("bridgeDestChainBadge");
  if (srcBadge && srcNet) srcBadge.innerText = `Chain ID: ${srcNet.chainId}`;
  if (dstBadge && dstNet) dstBadge.innerText = `Chain ID: ${dstNet.chainId}`;

  const pIn = getBridgePrice(srcSym);
  const pOut = getBridgePrice(dstSym);
  const effectiveBps = getEffectiveBridgeFeeBps();
  const feeBps = isOwnerWalletConnected() ? 0 : effectiveBps;
  const feeAmt = (amtIn * feeBps) / 10000;
  const netIn = Math.max(0, amtIn - feeAmt);
  const usdVal = netIn * pIn;
  const estOut = pOut > 0 ? usdVal / pOut : 0;

  const outEl = document.getElementById("bridgeAmountOut");
  const inUsdEl = document.getElementById("bridgeInUsd");
  const outUsdEl = document.getElementById("bridgeOutUsd");
  const rateEl = document.getElementById("bridgeRateText");
  const feeEl = document.getElementById("bridgeFeeText");
  const ruleEl = document.getElementById("bridgeFeeRuleLabel");
  const vaultEl = document.getElementById("bridgeVaultAddr");

  if (outEl) outEl.innerText = estOut > 0 ? estOut.toFixed(6).replace(/\.?0+$/, "") : "0.00";
  if (inUsdEl) inUsdEl.innerText = `~$${(amtIn * pIn).toFixed(2)}`;
  if (outUsdEl) outUsdEl.innerText = `~$${usdVal.toFixed(2)}`;
  if (rateEl) rateEl.innerText = `1 ${srcSym} = ${(pIn / Math.max(0.000001, pOut)).toFixed(4)} ${dstSym}`;
  if (ruleEl) ruleEl.innerText = `Bridge Fee (${(effectiveBps / 100).toFixed(2)}% / Owner 0%)`;
  if (feeEl) feeEl.innerText = isOwnerWalletConnected() ? `0.00 ${srcSym} (Owner Exempt)` : `${feeAmt.toFixed(6)} ${srcSym} (${(feeBps / 100).toFixed(2)}%)`;

  const cfg = getContractConfig();
  const vaultAddr = srcKey === "himex"
    ? (cfg.bridgeVault || OFFICIAL_BRIDGE_VAULT_HIMEX)
    : ((bridgeConfigCache.vaults && bridgeConfigCache.vaults[srcKey]) || getEffectiveFeeReceiver());
  if (vaultEl) vaultEl.innerText = vaultAddr;
}

async function submitBridgeTransfer() {
  const notice = document.getElementById("bridgeNotice");
  const provider = getEvmProvider();
  if (!provider) return connectWeb3Wallet();

  const srcKey = document.getElementById("bridgeSourceChain").value;
  const dstKey = document.getElementById("bridgeDestChain").value;
  if (srcKey === dstKey) {
    notice.innerHTML = `<span class="text-red-400">Select two different blockchains to bridge.</span>`;
    notice.classList.remove("hidden");
    return;
  }

  const srcNet = NETWORKS[srcKey];
  const dstNet = NETWORKS[dstKey];
  const srcSym = document.getElementById("bridgeSourceToken").value;
  const dstSym = document.getElementById("bridgeDestToken").value;
  const amtStr = document.getElementById("bridgeAmountIn").value;
  const amtNum = parseFloat(amtStr);

  if (!Number.isFinite(amtNum) || amtNum <= 0) {
    notice.innerHTML = `<span class="text-red-400">Enter a valid amount greater than 0.</span>`;
    notice.classList.remove("hidden");
    return;
  }

  const srcTok = (BRIDGE_CHAIN_TOKENS[srcKey] || []).find(t => t.symbol === srcSym);
  if (!srcTok) {
    notice.innerHTML = `<span class="text-red-400">Unsupported source token.</span>`;
    notice.classList.remove("hidden");
    return;
  }

  try {
    if (!walletAddress) {
      const accs = await provider.request({ method: "eth_requestAccounts" });
      walletAddress = accs[0];
      updateWalletHeaderUi();
    }

    const recipient = (document.getElementById("bridgeRecipient")?.value || walletAddress).trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
      notice.innerHTML = `<span class="text-red-400">Invalid destination 0x recipient address.</span>`;
      notice.classList.remove("hidden");
      return;
    }

    notice.innerHTML = `<span class="text-yellow-300">Switching wallet to ${srcNet.name} (${srcNet.chainId})...</span>`;
    notice.classList.remove("hidden");
    await ensureEvmChain(provider, srcNet);

    const cfg = getContractConfig();
    const vaultAddr = (srcKey === "himex" || srcKey === "tataservice")
      ? (cfg.bridgeVault || (bridgeConfigCache.vaults && bridgeConfigCache.vaults[srcKey]) || OFFICIAL_BRIDGE_VAULT_HIMEX)
      : ((bridgeConfigCache.vaults && bridgeConfigCache.vaults[srcKey]) || getEffectiveFeeReceiver());
    const amountWei = toWeiBigInt(amtStr, srcTok.decimals || 18);
    if (amountWei <= 0n) throw new Error("Amount too small.");

    notice.innerHTML = `<span class="text-cyan-300">Confirm ${amtStr} ${srcSym} deposit on ${srcNet.name} in your wallet...</span>`;

    let txHash;
    if (srcTok.isNative) {
      txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [{
          from: walletAddress,
          to: vaultAddr,
          value: "0x" + amountWei.toString(16)
        }]
      });
    } else {
      txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [{
          from: walletAddress,
          to: srcTok.address,
          data: encodeErc20Transfer(vaultAddr, amountWei)
        }]
      });
    }

    const expUrl = `${srcNet.explorer}/tx/${txHash}`;
    notice.innerHTML = `<span class="text-emerald-300">Source Tx sent (<a href="${expUrl}" target="_blank" class="underline">${txHash.slice(0, 12)}...</a>). Verifying on ${srcNet.name} RPC...</span>`;

    const apiUrl = getApiBaseUrl();
    let transfer = null;
    if (apiUrl !== null) {
      const res = await fetch(apiUrl + "/api/bridge/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceChain: srcKey,
          destChain: dstKey,
          senderAddress: walletAddress,
          recipientAddress: recipient,
          sourceSymbol: srcSym,
          destSymbol: dstSym,
          amountIn: amtNum,
          sourceTxHash: txHash
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Bridge verification failed.");
      transfer = json.transfer;
    }

    saveLocalTx({
      title: `Bridge: ${amtStr} ${srcSym} (${srcNet.symbol}) → ${dstSym} (${dstNet.symbol})`,
      subtitle: `To ${recipient.slice(0, 8)}...${recipient.slice(-6)}`,
      txHash,
      explorerUrl: expUrl
    });

    if (transfer && transfer.status === "completed" && transfer.dest_tx_hash) {
      notice.innerHTML = `<span class="text-emerald-400 font-bold">Bridge Completed! Destination Tx: <a href="${dstNet.explorer}/tx/${transfer.dest_tx_hash}" target="_blank" class="underline">${transfer.dest_tx_hash.slice(0, 14)}...</a></span>`;
    } else {
      notice.innerHTML = `<span class="text-cyan-300 font-bold">Source Deposit Verified! Waiting for destination release on ${dstNet.name}. Check Tracker below.</span>`;
    }
    loadBridgeTransfers();
  } catch (err) {
    notice.innerHTML = `<span class="text-red-400">Bridge Error: ${err.message}</span>`;
    notice.classList.remove("hidden");
  }
}

async function loadBridgeTransfers() {
  const container = document.getElementById("bridgeTransfersList");
  if (!container) return;
  const apiUrl = getApiBaseUrl();
  if (apiUrl === null) return;
  try {
    const qs = walletAddress ? `?sender=${encodeURIComponent(walletAddress)}` : "";
    const res = await fetch(apiUrl + "/api/bridge/transfers" + qs);
    if (!res.ok) return;
    const data = await res.json();
    const list = data.transfers || [];
    if (list.length === 0) {
      container.innerHTML = `<div class="text-gray-500 text-center py-8">No cross-chain bridge transfers yet. Connect your wallet to bridge tokens across networks.</div>`;
      return;
    }
    container.innerHTML = list.map(t => {
      const srcNet = NETWORKS[t.source_chain] || { name: t.source_chain, explorer: "#" };
      const dstNet = NETWORKS[t.dest_chain] || { name: t.dest_chain, explorer: "#" };
      const badgeCls =
        t.status === "completed"
          ? "bg-emerald-500/15 text-emerald-300"
          : t.status === "failed_on_source"
            ? "bg-red-500/15 text-red-300"
            : "bg-yellow-500/15 text-yellow-300";
      return `
        <div class="card-darker rounded-xl p-3.5 border border-gray-800 space-y-1.5">
          <div class="flex justify-between items-center gap-2">
            <span class="font-bold text-white">${Number(t.amount_in)} ${t.source_token_symbol} (${srcNet.name}) → ${Number(t.amount_out).toFixed(4)} ${t.dest_token_symbol} (${dstNet.name})</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeCls}">${t.status}</span>
          </div>
          <div class="text-[11px] text-gray-400 flex flex-wrap justify-between gap-2">
            <span>Src Tx: <a href="${srcNet.explorer}/tx/${t.source_tx_hash}" target="_blank" class="text-cyan-300 underline font-mono">${t.source_tx_hash.slice(0, 12)}...</a> (${t.confirmations || 0} confs)</span>
            ${
              t.dest_tx_hash
                ? `<span>Dest Tx: <a href="${dstNet.explorer}/tx/${t.dest_tx_hash}" target="_blank" class="text-emerald-300 underline font-mono">${t.dest_tx_hash.slice(0, 12)}...</a></span>`
                : `<button onclick="refreshBridgeStatus('${t.bridge_id}')" class="text-yellow-400 underline font-bold">Verify / Refresh</button>`
            }
          </div>
          ${t.error_message ? `<div class="text-[10px] text-amber-300">${escapeHtml(t.error_message)}</div>` : ""}
        </div>`;
    }).join("");
  } catch {}
}

async function refreshBridgeStatus(bridgeId) {
  const apiUrl = getApiBaseUrl();
  if (apiUrl === null) return;
  try {
    await fetch(apiUrl + "/api/bridge/refresh/" + encodeURIComponent(bridgeId), { method: "POST" });
    loadBridgeTransfers();
    if (isOwnerWalletConnected()) renderAdminBridgeRelayerQueue();
  } catch {}
}

async function renderAdminBridgeRelayerQueue() {
  if (!isOwnerWalletConnected()) return;
  const el = document.getElementById("adminBridgeQueueList");
  if (!el) return;
  const apiUrl = getApiBaseUrl();
  if (apiUrl === null) return;
  try {
    const res = await fetch(apiUrl + "/api/bridge/transfers");
    if (!res.ok) return;
    const data = await res.json();
    const pending = (data.transfers || []).filter(t => t.status !== "completed" && t.status !== "failed_on_source");
    if (pending.length === 0) {
      el.innerHTML = `<div class="text-emerald-400 text-[11px]">All verified cross-chain bridge transfers are completed!</div>`;
      return;
    }
    window._adminPendingBridgeMap = {};
    pending.forEach(p => { window._adminPendingBridgeMap[p.bridge_id] = p; });
    el.innerHTML = pending.map(t => {
      const dstNet = NETWORKS[t.dest_chain] || { name: t.dest_chain };
      return `
        <div class="bg-[#090c12] border border-gray-800 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div class="font-bold text-white">${Number(t.amount_in)} ${t.source_token_symbol} → ${Number(t.amount_out).toFixed(4)} ${t.dest_token_symbol} on ${dstNet.name}</div>
            <div class="text-[10px] text-gray-400 font-mono">To: ${t.recipient_address} • Status: ${t.status} (${t.confirmations || 0} confs)</div>
          </div>
          <div class="flex gap-2 shrink-0">
            <button onclick="refreshBridgeStatus('${t.bridge_id}')" class="px-2.5 py-1.5 rounded-lg bg-[#131823] border border-gray-700 text-cyan-300 font-bold text-[11px]">Re-Verify</button>
            <button onclick="ownerReleaseBridgeTransfer('${t.bridge_id}')" class="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-extrabold text-[11px]">Release on Dest</button>
          </div>
        </div>`;
    }).join("");
  } catch {}
}

async function ownerReleaseBridgeTransfer(bridgeId) {
  if (!isOwnerWalletConnected()) return;
  const rec = window._adminPendingBridgeMap?.[bridgeId];
  if (!rec) return;
  const provider = getEvmProvider();
  if (!provider) return connectWeb3Wallet();
  const dstNet = NETWORKS[rec.dest_chain];
  const dstTok = (BRIDGE_CHAIN_TOKENS[rec.dest_chain] || []).find(t => t.symbol === rec.dest_token_symbol);
  if (!dstNet || !dstTok) return;

  try {
    await ensureEvmChain(provider, dstNet);
    const amountWei = toWeiBigInt(String(rec.amount_out), dstTok.decimals || 18);
    let destTxHash;
    if (dstTok.isNative) {
      destTxHash = await provider.request({
        method: "eth_sendTransaction",
        params: [{ from: walletAddress, to: rec.recipient_address, value: "0x" + amountWei.toString(16) }]
      });
    } else {
      destTxHash = await provider.request({
        method: "eth_sendTransaction",
        params: [{ from: walletAddress, to: dstTok.address, data: encodeErc20Transfer(rec.recipient_address, amountWei) }]
      });
    }
    const apiUrl = getApiBaseUrl();
    if (apiUrl !== null) {
      await fetch(apiUrl + "/api/bridge/mark-released", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bridgeId, ownerWallet: walletAddress, destTxHash })
      });
    }
    renderAdminBridgeRelayerQueue();
    loadBridgeTransfers();
  } catch (err) {
    alert("Release error: " + err.message);
  }
}
