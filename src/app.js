// ============================================================
//  src/app.js  –  Express application setup
//
//  This file:
//    1. Creates the Express app
//    2. Adds global middleware (JSON parsing)
//    3. Mounts all route groups
//    4. Handles 404 and global errors
// ============================================================

const express = require("express");

const authRoutes        = require("./routes/authRoutes");
const userRoutes        = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const dashboardRoutes   = require("./routes/dashboardRoutes");

const app = express();

// ── Global Middleware ─────────────────────────────────────────
app.use(express.json());                    // parse JSON request bodies
app.use(express.urlencoded({ extended: false }));  // parse form data

// ── Health Check / Root ───────────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Finance Dashboard API is running!",
    version: "1.0.0",
    availableRoutes: {
      auth:         "/api/auth",
      users:        "/api/users",
      transactions: "/api/transactions",
      dashboard:    "/api/dashboard",
    },
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",         authRoutes);
app.use("/api/users",        userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard",    dashboardRoutes);

// ── 404 Handler (unknown routes) ─────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route '${req.originalUrl}' not found.`,
  });
});

// ── Global Error Handler ──────────────────────────────────────
// Catches any error passed via next(err) from controllers
app.use((err, req, res, next) => {
  console.error("Global error:", err);

  // Mongoose: invalid ObjectId (e.g. /api/users/abc123bad)
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID format." });
  }

  // Mongoose: duplicate key (e.g. same email twice)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error.",
  });
});

module.exports = app;
