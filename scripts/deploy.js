const hre = require("hardhat");

async function main() {
  // Get the contract factory
  const StorageSystemFactory = await hre.ethers.getContractFactory("StorageSystem");

  // Deploy the contract
  const storageSystem = await StorageSystemFactory.deploy();

  // Wait until the contract is actually deployed
  await storageSystem.waitForDeployment();

  // Get the contract address
  const address = await storageSystem.getAddress();

  console.log(`✅ Contract deployed at: ${address}`);
}

main().catch((error) => {
  console.error("❌ Error deploying contract:", error);
  process.exitCode = 1;
});
