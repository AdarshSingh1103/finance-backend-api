// ============================================================
//  src/routes/authRoutes.js
//
//  Public routes (no token needed):
//    POST /api/auth/register
//    POST /api/auth/login
//
//  Protected route (token required):
//    GET  /api/auth/me
// ============================================================

const express = require("express");
const { body } = require("express-validator");
const { register, login, getMe } = require("../controllers/authController");
const { protect }                 = require("../middleware/auth");

const router = express.Router();

// Validation rules for register
const registerRules = [
  body("name")
    .trim().notEmpty().withMessage("Name is required"),
  body("email")
    .isEmail().withMessage("Valid email required"),
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(["viewer", "analyst", "admin"]).withMessage("Role must be viewer, analyst, or admin"),
];

// Validation rules for login
const loginRules = [
  body("email").isEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password is required"),
];

// ── Routes ───────────────────────────────────────────────────
router.post("/register", registerRules, register);
router.post("/login",    loginRules,    login);
router.get( "/me",       protect,       getMe);    // protected

module.exports = router;
