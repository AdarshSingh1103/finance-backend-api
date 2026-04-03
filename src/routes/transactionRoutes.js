// ============================================================
//  src/routes/transactionRoutes.js
//
//  READ  routes → all authenticated users (viewer / analyst / admin)
//  WRITE routes → admin only
// ============================================================

const express = require("express");
const { body } = require("express-validator");
const {
  createTransaction, getTransactions,
  getTransactionById, updateTransaction, deleteTransaction,
} = require("../controllers/transactionController");
const { protect }   = require("../middleware/auth");
const { roleGuard } = require("../middleware/roleGuard");

const router = express.Router();

// All transaction routes require login
router.use(protect);

// Validation rules reused for both create and update
const txRules = [
  body("amount")
    .isFloat({ min: 0.01 }).withMessage("Amount must be a positive number"),
  body("type")
    .isIn(["income","expense"]).withMessage("Type must be income or expense"),
  body("category")
    .isIn(["salary","freelance","investment","rent","food","transport",
           "utilities","healthcare","entertainment","education","other"])
    .withMessage("Invalid category"),
  body("date")
    .optional().isISO8601().withMessage("Date must be a valid date (YYYY-MM-DD)"),
  body("notes")
    .optional().isLength({ max: 300 }).withMessage("Notes max 300 characters"),
];

// ── READ (all roles) ──────────────────────────────────────────
router.get("/",    getTransactions);
router.get("/:id", getTransactionById);

// ── WRITE (admin only) ────────────────────────────────────────
router.post(  "/",    roleGuard("admin"), txRules, createTransaction);
router.put(   "/:id", roleGuard("admin"), txRules, updateTransaction);
router.delete("/:id", roleGuard("admin"),          deleteTransaction);

module.exports = router;
