// ============================================================
//  server.js  –  Entry point
// ============================================================

const path = require("path");

// Load .env from the EXACT folder where server.js lives
require("dotenv").config({ path: path.join(__dirname, ".env") });

// ── Debug: print what was loaded (remove after it works) ─────
console.log("📂  Looking for .env at:", path.join(__dirname, ".env"));
console.log("🔑  MONGO_URI loaded:", process.env.MONGO_URI ? "YES ✅" : "NO ❌ — .env not found or empty");
console.log("🔑  JWT_SECRET loaded:", process.env.JWT_SECRET ? "YES ✅" : "NO ❌");

const app       = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

// Connect to MongoDB then start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀  Server running on http://localhost:${PORT}`);
    console.log(`📋  Health check → GET http://localhost:${PORT}/\n`);
  });
}).catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
