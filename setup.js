// ============================================================
//  setup.js  –  Run this ONCE to create your .env file
//
//  Usage:  node setup.js
//
//  It will ask you for your MongoDB Atlas connection string
//  and write a clean .env file automatically.
// ============================================================

const fs       = require("fs");
const path     = require("path");
const readline = require("readline");

const rl = readline.createInterface({
  input:  process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));

async function main() {
  console.log("\n========================================");
  console.log("   Finance Backend — .env Setup Helper");
  console.log("========================================\n");

  console.log("Paste your MongoDB Atlas connection string below.");
  console.log("It looks like:  mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/\n");

  let mongoUri = await ask("Your Atlas connection string: ");

  // Strip any accidental quotes the user may have pasted
  mongoUri = mongoUri.replace(/^["']|["']$/g, "").trim();

  // Check it starts correctly
  if (!mongoUri.startsWith("mongodb")) {
    console.error("\n❌  That does not look like a MongoDB URI. It should start with mongodb");
    rl.close();
    process.exit(1);
  }

  // Add database name if missing
  if (!mongoUri.includes("/finance_dashboard")) {
    // Insert finance_dashboard before the ? if present, else at the end
    if (mongoUri.includes("?")) {
      mongoUri = mongoUri.replace("?", "finance_dashboard?");
    } else if (mongoUri.endsWith("/")) {
      mongoUri = mongoUri + "finance_dashboard";
    } else {
      mongoUri = mongoUri + "/finance_dashboard";
    }
    console.log("\n✅  Added database name 'finance_dashboard' to your URI automatically.");
  }

  const envContent = [
    "PORT=5000",
    `MONGO_URI=${mongoUri}`,
    "JWT_SECRET=myfinanceappsecret2024changethis",
    "JWT_EXPIRES_IN=7d",
    "",
  ].join("\n");

  const envPath = path.join(__dirname, ".env");
  fs.writeFileSync(envPath, envContent, { encoding: "utf8" });

  console.log("\n✅  .env file created successfully at:", envPath);
  console.log("\n📄  Contents written:");
  console.log("─────────────────────────────────");
  console.log(envContent);
  console.log("─────────────────────────────────");
  console.log("\n▶   Now run:  npm run dev\n");

  rl.close();
}

main().catch((err) => {
  console.error("Error:", err.message);
  rl.close();
  process.exit(1);
});
