const hre = require("hardhat");

async function main() {
  console.log("=== HIMEX Swap Cross-Chain Bridge Vault Deployment ===");
  const OFFICIAL_FEE_RECEIVER = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556";
  const relayer = process.env.BRIDGE_RELAYER_ADDRESS || OFFICIAL_FEE_RECEIVER;
  const bridgeFeeBps = Number(process.env.BRIDGE_FEE_BPS || "10"); // 0.10%

  const Vault = await hre.ethers.getContractFactory("HimexSwapBridgeVault");
  const vault = await Vault.deploy(OFFICIAL_FEE_RECEIVER, relayer, bridgeFeeBps);
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  const network = await hre.ethers.provider.getNetwork();

  console.log(`✓ HimexSwapBridgeVault deployed on ${network.name} (${network.chainId}): ${vaultAddress}`);
  console.log(`  - Fee Receiver: ${OFFICIAL_FEE_RECEIVER}`);
  console.log(`  - Relayer: ${relayer}`);
  console.log(`  - Bridge Fee: ${bridgeFeeBps / 100}%`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
