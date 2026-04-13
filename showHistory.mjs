import fs from "fs";

const historyFile = "./data/history.json";

if (!fs.existsSync(historyFile)) {
  console.log("⚠️ No history found.");
  process.exit(0);
}

const history = JSON.parse(fs.readFileSync(historyFile));

console.log("\n📜 Copy-On-Write Version History\n");

history.forEach((entry, index) => {
  console.log(`🔹 Version ${index + 1}`);
  console.log(`   File      : ${entry.filename}`);
  console.log(`   Hash      : ${entry.hash}`);
  console.log(`   Prev Hash : ${entry.prevHash || "None (Genesis)"}`);
  console.log(`   Time      : ${entry.timestamp}`);
  console.log("-----------------------------------");
});
