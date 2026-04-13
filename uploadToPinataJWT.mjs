import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

// ==========================
// Your Pinata JWT (keep safe)
// ==========================
const JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0MDJjYWFlZi1lNGI2LTRmYzctODI5Ni00MGQwNmMwMGQ4MjUiLCJlbWFpbCI6IjIwMjIwMDE0NTMudXRrYXJzaEB1Zy5zaGFyZGEuYWMuaW4iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwicGluX3BvbGljeSI6eyJyZWdpb25zIjpbeyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJGUkExIn0seyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJOWUMxIn1dLCJ2ZXJzaW9uIjoxfSwibWZhX2VuYWJsZWQiOmZhbHNlLCJzdGF0dXMiOiJBQ1RJVkUifSwiYXV0aGVudGljYXRpb25UeXBlIjoic2NvcGVkS2V5Iiwic2NvcGVkS2V5S2V5IjoiMjM0MTllYzY0ZWE1NDJlMmUyOGIiLCJzY29wZWRLZXlTZWNyZXQiOiIxNzdkM2JhZDllYjdjODQ3YWQ0ZTc3ODMzZTM1M2I4YjMzNzcxYTc1NmE4MDgxNzUwNGY2ZWZhNzQzYmEwYTMyIiwiZXhwIjoxNzg4NTgwNzM1fQ.FkyxvzO5XitmQzVQ6ILeY9pQDi8o1dhq5uiuAjRkUSw";

// ==========================
// CLI argument for file path
// ==========================
let filePath = process.argv[2];

// If no file given, show usage
if (!filePath) {
  console.error("C:/Users/benut/Downloads/si.pdf");
  console.error("👉 Usage: node uploadToPinataJWT.mjs <file_path>");
  process.exit(1);
}

// Normalize Windows paths (so both C:\ and C:/ work)
filePath = path.normalize(filePath);

// ==========================
// History file path
// ==========================
const historyFile = './data/history.json';

// Ensure history.json exists
if (!fs.existsSync(historyFile)) {
  fs.writeFileSync(historyFile, JSON.stringify([]));
}

// ==========================
// Upload Function
// ==========================
async function uploadToPinata() {
  console.log(`📤 Reading file: ${filePath}`);
  const data = new FormData();
  data.append('file', fs.createReadStream(path.resolve(filePath)));

  console.log("📡 Uploading to Pinata...");
  try {
    const res = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', data, {
      maxBodyLength: 'Infinity',
      headers: {
        ...data.getHeaders(),
        Authorization: `Bearer ${JWT}`,
      },
    });

    const ipfsHash = res.data.IpfsHash;
    console.log('✅ File uploaded!');
    console.log('🔗 IPFS Hash:', ipfsHash);

    // Load history
    const history = JSON.parse(fs.readFileSync(historyFile));

    // Find previous hash (for blockchain-style linking)
    const prevHash = history.length > 0 ? history[history.length - 1].hash : null;

    // Create new history entry
    const entry = {
      filename: path.basename(filePath),
      hash: ipfsHash,
      prevHash: prevHash,
      timestamp: new Date().toISOString()
    };

    // Append and save history
    history.push(entry);
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));

    console.log("📝 History updated!");
  } catch (err) {
    console.error('❌ Upload error:', err.response?.data || err.message);
  }
}

// Run the upload
uploadToPinata();
