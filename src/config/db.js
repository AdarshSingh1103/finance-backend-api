// ============================================================
// src/config/db.js – MongoDB connection using Mongoose
// ============================================================

const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  // Check if MONGO_URI is available
  if (!uri) {
    console.error("❌ MONGO_URI is missing!");
    console.error("Please check your .env file in the root folder.");
    console.error("It should look something like: MONGO_URI=mongodb+srv://...");
    process.exit(1);
  }

  try {
    console.log("⏳ Trying to connect to MongoDB...");

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000, // timeout if server not reachable
      socketTimeoutMS: 45000,
    });

    console.log(`✅ Connected to MongoDB: ${conn.connection.host}`);

  } catch (error) {
    console.error(`❌ Failed to connect to MongoDB: ${error.message}`);

    console.error("\n🔍 Possible reasons:");
    console.error("1. Incorrect password in MONGO_URI");
    console.error("2. IP not added in MongoDB Atlas (Network Access → allow 0.0.0.0/0)");
    console.error("3. Missing database name in URI (add /finance_dashboard before ?)");
    console.error("4. Internet connection issue");

    process.exit(1);
  }
};

module.exports = connectDB;