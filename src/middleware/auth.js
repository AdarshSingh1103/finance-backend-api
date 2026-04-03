// ============================================================
//  src/middleware/auth.js  –  JWT authentication middleware
//
//  Usage: add  protect  before any route that needs login.
//  Example:  router.get("/me", protect, getMe)
//
//  What it does:
//    1. Reads the Authorization header → "Bearer <token>"
//    2. Verifies the JWT signature & expiry
//    3. Loads the matching user from MongoDB
//    4. Attaches user to req.user so controllers can use it
// ============================================================

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    // Step 1 – Check header exists
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided. Please log in.",
      });
    }

    // Step 2 – Extract token (everything after "Bearer ")
    const token = authHeader.split(" ")[1];

    // Step 3 – Verify token (throws if invalid or expired)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Step 4 – Load user from DB to get fresh data
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token is valid but user no longer exists.",
      });
    }

    // Step 5 – Block deactivated accounts
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated. Contact an admin.",
      });
    }

    // Step 6 – Attach user to request for use in controllers
    req.user = user;
    next();

  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Invalid token." });
    }
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired. Please log in again." });
    }
    res.status(500).json({ success: false, message: "Authentication error." });
  }
};

module.exports = { protect };
