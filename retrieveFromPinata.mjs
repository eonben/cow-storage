import axios from "axios";
import fs from "fs";
import path from "path";

// ==========================
// CLI argument (IPFS hash)
// ==========================
const hash = process.argv[2];

if (!hash) {
  console.error("❌ Please provide an IPFS hash");
  console.error("👉 Usage: node retrieveFromPinata.mjs <ipfs_hash>");
  process.exit(1);
}

// ==========================
// Output directory
// ==========================
const outputDir = "./downloads";
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

const outputPath = path.join(outputDir, hash);

// ==========================
// Download from IPFS
// ==========================
async function retrieve() {
  const url = `https://gateway.pinata.cloud/ipfs/${hash}`;
  console.log(`📥 Downloading from IPFS: ${url}`);

  const response = await axios.get(url, { responseType: "stream" });
  const writer = fs.createWriteStream(outputPath);

  response.data.pipe(writer);

  writer.on("finish", () => {
    console.log("✅ File retrieved successfully!");
    console.log("📁 Saved at:", outputPath);
  });
}

retrieve();
