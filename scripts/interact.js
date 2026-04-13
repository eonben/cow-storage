const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  // ✅ Replace this with your own deployed contract address
  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  // ✅ Load the ABI from the artifact
  const artifact = await hre.artifacts.readArtifact("StorageSystem");

  // ✅ Create a contract instance manually with signer
  const contract = new hre.ethers.Contract(contractAddress, artifact.abi, deployer);

  const fileName = "Uploaded resume (1).pdf";

  console.log("📤 Uploading initial file...");

  try {
    const tx1 = await contract.uploadFile(fileName, "Qm123FakeHashForV1");
    await tx1.wait();
    console.log("✅ Uploaded version 1");
  } catch (err) {
    console.error("⚠️ Could not upload initial file:", err.message);
  }

  console.log("📤 Updating file...");
  const tx2 = await contract.updateFile(fileName, "Qm456FakeHashForV2");
  await tx2.wait();
  console.log("✅ Uploaded version 2");

  console.log("📥 Fetching versions...");
  const versions = await contract.getVersions(fileName);

  console.log("🧾 File Versions:");
  versions.forEach((v) => {
    console.log(`  Version ${Number(v.version)}:`);
    console.log(`   ↳ Hash: ${v.contentHash}`);
    console.log(`   ↳ Parent: ${Number(v.parentVersion)}`);
    console.log(`   ↳ Timestamp: ${new Date(Number(v.timestamp) * 1000).toLocaleString()}`);
  });
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
