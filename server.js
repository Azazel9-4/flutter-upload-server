const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.SERVER_URL || `http://localhost:${PORT}`;

// Enable CORS
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// ------------------------------------------------------------
// Routes
// ------------------------------------------------------------

// Upload MP3 + album image
app.post("/upload", upload.fields([
  { name: "mp3", maxCount: 1 },
  { name: "album", maxCount: 1 }
]), (req, res) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return res.status(400).json({ success: false, message: "No files uploaded" });
  }

  const mp3File = req.files["mp3"] ? req.files["mp3"][0] : null;
  const albumFile = req.files["album"] ? req.files["album"][0] : null;

  const mp3Url = mp3File ? `${BASE_URL}/uploads/${mp3File.filename}` : null;
  const albumUrl = albumFile ? `${BASE_URL}/uploads/${albumFile.filename}` : null;

  res.json({ mp3Url, albumUrl });
});

// Serve uploaded files publicly
app.use("/uploads", express.static(uploadDir));

// Root route
app.get("/", (req, res) => {
  res.send("Node.js Upload Server is running!");
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at ${BASE_URL}`);
});
