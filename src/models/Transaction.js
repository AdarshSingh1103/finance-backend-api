// ============================================================
//  src/models/Transaction.js  –  Financial record schema
//
//  Fields:
//    amount    – positive number (e.g. 500.00)
//    type      – "income" or "expense"
//    category  – one of the allowed categories below
//    date      – when the transaction happened
//    notes     – optional description
//    createdBy – which user created this record
//    isDeleted – soft-delete flag (true = hidden from queries)
// ============================================================

const mongoose = require("mongoose");

const CATEGORIES = [
  "salary", "freelance", "investment",        // income types
  "rent", "food", "transport", "utilities",   // common expenses
  "healthcare", "entertainment", "education", // more expenses
  "other",
];

const transactionSchema = new mongoose.Schema(
  {
    amount: {
      type:     Number,
      required: [true, "Amount is required"],
      min:      [0.01, "Amount must be greater than 0"],
    },
    type: {
      type:     String,
      required: [true, "Type is required (income or expense)"],
      enum:     { values: ["income", "expense"], message: "Type must be income or expense" },
    },
    category: {
      type:     String,
      required: [true, "Category is required"],
      enum:     { values: CATEGORIES, message: "Invalid category" },
    },
    date: {
      type:     Date,
      required: [true, "Date is required"],
      default:  Date.now,
    },
    notes: {
      type:      String,
      trim:      true,
      maxlength: [300, "Notes cannot exceed 300 characters"],
      default:   "",
    },
    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    isDeleted: {
      type:    Boolean,
      default: false,    // soft delete – never physically removed
    },
  },
  { timestamps: true }
);

// ── Indexes for fast filtering by type, category, date ───────
transactionSchema.index({ type: 1, category: 1, date: -1 });
transactionSchema.index({ createdBy: 1 });

// ── Auto-exclude soft-deleted records from ALL find queries ──
transactionSchema.pre(/^find/, function (next) {
  this.where({ isDeleted: false });
  next();
});

module.exports = mongoose.model("Transaction", transactionSchema);
