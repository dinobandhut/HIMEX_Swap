const hre = require("hardhat");

async function main() {
  console.log("=== HIMEX Swap Protocol Deployment ===");

  // Official DEX Fee Receiver Wallet as configured:
  const OFFICIAL_FEE_RECEIVER = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556";
  console.log(`DEX Owner & Fee Receiver: ${OFFICIAL_FEE_RECEIVER}`);

  const network = await hre.ethers.provider.getNetwork();
  const chainId = Number(network.chainId);

  // 1. Deploy or reuse WHMX (Wrapped HMX - required for native HMX swaps & liquidity)
  let whmxAddress = (process.env.WHMX_ADDRESS || "").trim();
  if (!whmxAddress) {
    const WHMX = await hre.ethers.getContractFactory("WHMX");
    const whmx = await WHMX.deploy();
    await whmx.waitForDeployment();
    whmxAddress = await whmx.getAddress();
    console.log(`✓ WHMX (Wrapped HMX) deployed to: ${whmxAddress}`);
  } else {
    console.log(`✓ Using configured WHMX address: ${whmxAddress}`);
  }

  // 2. Deploy or reuse USDT (18 decimals on HIMEX Smart Chain 810161)
  const mainnetUsdtByChain = {
    1: "0xdAC17F958D2ee523a2206206994597C13D831ec7",     // Ethereum Mainnet USDT
    56: "0x55d398326f99059fF775485246999027B3197955",    // BNB Smart Chain Mainnet USDT
    137: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",   // Polygon Mainnet USDT
    1116: "0x900101d06A7426441Ae63e9AB3B9b0F63Be145F1",  // Core Mainnet USDT
  };
  let usdtAddress = (process.env.USDT_ADDRESS || mainnetUsdtByChain[chainId] || "").trim();
  if (!usdtAddress) {
    const HimexUSDT = await hre.ethers.getContractFactory("HimexUSDT");
    const usdt = await HimexUSDT.deploy();
    await usdt.waitForDeployment();
    usdtAddress = await usdt.getAddress();
    console.log(`✓ HimexUSDT (USDT) deployed to: ${usdtAddress}`);
  } else {
    console.log(`✓ Using configured USDT address: ${usdtAddress}`);
  }

  // 3. Optionally deploy HMX ERC-20 token on HIMEX Smart Chain if not already provided
  let hmxTokenAddress = (process.env.HMX_TOKEN_ADDRESS || "").trim();
  if (!hmxTokenAddress && chainId === 810161) {
    const HimexToken = await hre.ethers.getContractFactory("HimexToken");
    const hmxToken = await HimexToken.deploy();
    await hmxToken.waitForDeployment();
    hmxTokenAddress = await hmxToken.getAddress();
    console.log(`✓ HimexToken (HMX ERC-20) deployed to: ${hmxTokenAddress}`);
  }

  // 4. Deploy HimexSwapFactory
  const Factory = await hre.ethers.getContractFactory("HimexSwapFactory");
  const factory = await Factory.deploy(OFFICIAL_FEE_RECEIVER);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log(`✓ HimexSwapFactory deployed to: ${factoryAddress}`);

  // 5. Deploy HimexSwapRouter (requires Factory + WHMX)
  const Router = await hre.ethers.getContractFactory("HimexSwapRouter");
  const router = await Router.deploy(factoryAddress, whmxAddress);
  await router.waitForDeployment();
  const routerAddress = await router.getAddress();
  console.log(`✓ HimexSwapRouter deployed to: ${routerAddress}`);

  // 6. Create initial WHMX / USDT Pool (0.30% fee tier = 3000)
  let poolAddress = "";
  try {
    const createPoolTx = await factory.createPool(whmxAddress, usdtAddress, 3000);
    await createPoolTx.wait();
    poolAddress = await factory.getPool(whmxAddress, usdtAddress, 3000);
    console.log(`✓ HimexSwapPool (WHMX/USDT) created at: ${poolAddress}`);
  } catch (err) {
    console.warn(`! Pool creation skipped or already exists: ${err.message}`);
  }

  // 7. Deploy HimexSwapFeeManager
  const FeeManager = await hre.ethers.getContractFactory("HimexSwapFeeManager");
  const feeManager = await FeeManager.deploy(OFFICIAL_FEE_RECEIVER);
  await feeManager.waitForDeployment();
  const feeManagerAddress = await feeManager.getAddress();
  console.log(`✓ HimexSwapFeeManager deployed to: ${feeManagerAddress}`);

  // 8. Deploy HimexSwapListingFee (Configured with 5 USDT fee to official receiver)
  const LISTING_FEE_AMOUNT = hre.ethers.parseUnits("5.0", 18); // 5 USDT
  const ListingFee = await hre.ethers.getContractFactory("HimexSwapListingFee");
  const listingFee = await ListingFee.deploy(
    OFFICIAL_FEE_RECEIVER,
    usdtAddress,
    LISTING_FEE_AMOUNT
  );
  await listingFee.waitForDeployment();
  const listingFeeAddress = await listingFee.getAddress();
  console.log(`✓ HimexSwapListingFee deployed to: ${listingFeeAddress}`);
  console.log(`  - Configured Fee: 5 USDT`);
  console.log(`  - Target Receiver Wallet: ${OFFICIAL_FEE_RECEIVER}`);

  console.log("\n=== Deployment Summary ===");
  console.log({
    WHMX: whmxAddress,
    USDT: usdtAddress,
    HMX_ERC20: hmxTokenAddress || "(optional)",
    Factory: factoryAddress,
    Pool_WHMX_USDT: poolAddress || "(create via createPool or addLiquidityETH)",
    Router: routerAddress,
    FeeManager: feeManagerAddress,
    ListingFee: listingFeeAddress,
    FeeReceiver: OFFICIAL_FEE_RECEIVER,
    Network: network.name,
    ChainId: chainId,
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
