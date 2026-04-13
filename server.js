import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import path from "path";
import axios from "axios";
import FormData from "form-data";

const app = express();
const PORT = 3000;

// =====================
// Middleware
// =====================
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// =====================
// Multer setup
// =====================
const upload = multer({ dest: "uploads/" });

// =====================
// Pinata JWT
// =====================
const JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiI0MDJjYWFlZi1lNGI2LTRmYzctODI5Ni00MGQwNmMwMGQ4MjUiLCJlbWFpbCI6IjIwMjIwMDE0NTMudXRrYXJzaEB1Zy5zaGFyZGEuYWMuaW4iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwicGluX3BvbGljeSI6eyJyZWdpb25zIjpbeyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJGUkExIn0seyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJOWUMxIn1dLCJ2ZXJzaW9uIjoxfSwibWZhX2VuYWJsZWQiOmZhbHNlLCJzdGF0dXMiOiJBQ1RJVkUifSwiYXV0aGVudGljYXRpb25UeXBlIjoic2NvcGVkS2V5Iiwic2NvcGVkS2V5S2V5IjoiZGQwOTEwMTdmODIyMTU0NjkzM2EiLCJzY29wZWRLZXlTZWNyZXQiOiI1ZTBkMmIxZGY5OTBmMGUzOTEzNGIxMzgzOTdhOTc4NzM2YzljMDAyODY3YzJjMWMyZTIyZWM2MDUyOTNlZTEwIiwiZXhwIjoxODAwNTA1MTI0fQ.0ERfYk7tfAi3K-5q2KbdaiDuHP-VROzOuOg0dWyovo0";

// =====================
// History file
// =====================
const HISTORY_FILE = "history.json";
if (!fs.existsSync(HISTORY_FILE)) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify([]));
}

// =====================
// Upload Route (COW)
// =====================
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file received" });
    }

    const form = new FormData();
    form.append("file", fs.createReadStream(req.file.path));

    const pinataRes = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${JWT}`
        },
        maxBodyLength: "Infinity"
      }
    );

    const ipfsHash = pinataRes.data.IpfsHash;

    const history = JSON.parse(fs.readFileSync(HISTORY_FILE));
    const prevHash = history.length ? history[history.length - 1].hash : "GENESIS";

    const entry = {
      filename: req.file.originalname,
      hash: ipfsHash,
      prevHash,
      timestamp: new Date().toISOString()
    };

    history.push(entry);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));

    fs.unlinkSync(req.file.path);

    res.json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================
// History Route
// =====================
app.get("/history", (req, res) => {
  const history = JSON.parse(fs.readFileSync(HISTORY_FILE));
  res.json(history);
});

// =====================
// Start Server
// =====================
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
