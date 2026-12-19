# HIMEX Swap – Full Decentralized Cryptocurrency Exchange (DEX)

HIMEX Swap is a production-oriented, permissionless decentralized cryptocurrency exchange inspired by Uniswap V3 and PancakeSwap, natively built for **HIMEX Smart Chain (Chain ID 810161 • HMX)** with multi-chain architecture for BNB Smart Chain, Ethereum, Polygon, and Core Blockchain.

---

## 🔑 DEX Core Configurations

- **Project Name:** HIMEX Swap
- **Default Network:** HIMEX Smart Chain (`810161` • `HMX` • `https://rpchimex.duckdns.org/rpc`)
- **Official DEX Owner Wallet:**  
  `0x3f48248FFE235a5205d1D781fB6c852c71fc1556`
- **Official DEX Fee Receiver Wallet:**  
  `0xe51a6adc58e6dd37f43875414c15b02d10647738`
- **Official Token Listing Fee:** **5.00 USDT**

---

## 🌟 Key Features & Architecture

### 1. Permissionless Token Listing with Automated Fee Collection
- **100% Permissionless:** Any wallet user can list their own ERC-20 or BEP-20 token without admin approval.
- **On-Chain Automated Fee:** When a user registers a listing, the `HimexSwapListingFee.sol` contract automatically transfers 5 USDT directly to the official fee receiver wallet (`0xe51a6adc58e6dd37f43875414c15b02d10647738`).
- **RPC Contract Verification:** Inspects token bytecode, name, symbol, decimals, and total supply via live JSON-RPC calls.
- **Safety Labels:** Clearly tags verified tokens vs community unverified tokens to protect traders from malicious contracts.

### 2. AMM Swap Engine
- Constant Product Formula ($x \cdot y = k$) with concentrated liquidity fee tiers (0.05%, 0.3%, 1.0%).
- Live quote calculation, slippage protection (0.1%, 0.5%, 1.0%, custom), price impact analysis, minimum received guarantees, and deadline checks.
- Transparent trading fees (0.25% standard: 0.20% to Liquidity Providers, 0.05% to Protocol Fee Treasury).

### 3. Liquidity Pools
- Create trading pairs, supply dual-sided liquidity, mint LP tokens, and earn swap fees.
- Real-time pool reserve tracking, pool share percentage calculation, and dynamic APR metrics.

### 4. 12 Dedicated DEX Screens (Android Jetpack Compose & Web)
1. **Home Dashboard:** Protocol TVL, 24h volume, quick swap card, trending tokens, recent transactions.
2. **Swap:** Token selector, live rate quotes, slippage tolerance, gas estimation, on-chain execution.
3. **Explore Tokens:** Searchable token registry with filters (Verified, Community, Top Gainers).
4. **Token Details:** Price chart canvas, contract address copy, HIMEX Explorer link, liquidity metrics.
5. **Create Token Listing:** Permissionless listing wizard with automated 5 USDT fee to `0xe51a6adc58e6dd37f43875414c15b02d10647738`.
6. **Create Liquidity Pool:** Custom token pair creator with fee tier selection.
7. **Add Liquidity:** Auto-balanced deposit calculation and LP minting.
8. **Remove Liquidity:** Percentage slider (25% to 100%) and token withdrawal preview.
9. **Portfolio:** Wallet net worth, token balances, active LP positions, accrued fee earnings.
10. **Transaction History:** Live list of swaps, additions, and listings with verified tx hashes.
11. **Analytics:** TVL and volume chart, fee collection analytics, top pools leaderboard.
12. **Admin Dashboard:** Owner controls for fee modification, receiver wallet update, emergency pause toggle, and verification badges.
13. **Web DEX View:** Interactive in-app Web3 DEX responsive interface.

---

## 📜 Smart Contracts (`/contracts`)

### Core Token Contracts (Required on HIMEX Smart Chain)
- `WHMX.sol`: Wrapped HMX (`WHMX`, 18 decimals) — wraps native `HMX` 1:1 for AMM swaps & pools.
- `HimexUSDT.sol`: Tether USD (`USDT`, 18 decimals) — required for listing fee payment, `WHMX/USDT` liquidity pool, and cross-chain bridge.
- `HimexToken.sol`: HIMEX Coin (`HMX`, 18 decimals) — ERC-20 representation of HMX (optional).
- `HimexBridgedToken.sol`: Reusable ERC-20 template to deploy bridged tokens (`BNB`, `ETH`, `BTCB`, `POL`, `CORE`, `CAKE`) on HIMEX Smart Chain.

### DEX & Cross-Chain Bridge Contracts
- `HimexSwapFactory.sol`: Deploys and indexes all liquidity pool pairs.
- `HimexSwapPool.sol`: Core AMM pool with constant product math, `mint`, `burn`, and `swap`.
- `HimexSwapRouter.sol`: Multi-hop swap execution, native `HMX` wrapping/unwrapping via `WHMX`, deadline enforcement, slippage validation, and liquidity addition.
- `HimexSwapBridgeVault.sol`: Cross-chain Lock & Release vault for native coins and ERC-20 tokens.
- `HimexSwapListingFee.sol`: Collects 5 USDT listing fee and routes it to `0xe51a6adc58e6dd37f43875414c15b02d10647738`. Includes reentrancy protection, emergency pause, and event logging (`TokenListed`).
- `HimexSwapFeeManager.sol`: Configures fee distribution between LPs and protocol treasury.

---

## 🚀 Deployment Instructions

### Smart Contracts (Hardhat)
```bash
# Install dependencies
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# Run unit tests
npx hardhat test

# Deploy full DEX & tokens to HIMEX Smart Chain (Chain ID 810161)
npx hardhat run scripts/deploy.js --network himex

# Deploy Cross-Chain Bridge Vault
npx hardhat run scripts/deploy-bridge.js --network himex
```

### Backend Indexer (Node.js & Google Cloud Run)
```bash
cd backend
npm install
npm start
```

### Database (Google Cloud SQL)
Import `backend/schema.sql` into your Cloud SQL PostgreSQL instance to index token metadata, pool reserves, and listing events.

---

## 🔒 Security Checklist Prior to Mainnet

1. Conduct a full independent third-party audit of all Solidity smart contracts.
2. Keep listing fee receiving keys secure with multi-signature hardware custody (e.g. Gnosis Safe).
3. Verify contract source code on BscScan using Hardhat Etherscan plugin.
4. Ensure emergency pause multi-sig authorization rules are active.
