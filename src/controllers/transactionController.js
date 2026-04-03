// ============================================================
//  src/controllers/transactionController.js
//
//  Handles:
//    POST   /api/transactions        – create  (admin)
//    GET    /api/transactions        – list    (all roles)
//    GET    /api/transactions/:id    – get one (all roles)
//    PUT    /api/transactions/:id    – update  (admin)
//    DELETE /api/transactions/:id    – soft delete (admin)
// ============================================================

const { validationResult } = require("express-validator");
const Transaction = require("../models/Transaction");

// ── POST /api/transactions ────────────────────────────────────
const createTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { amount, type, category, date, notes } = req.body;

    const transaction = await Transaction.create({
      amount,
      type,
      category,
      date:      date || Date.now(),
      notes:     notes || "",
      createdBy: req.user._id,      // automatically set from the token
    });

    res.status(201).json({ success: true, message: "Transaction created.", transaction });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/transactions ─────────────────────────────────────
//    Supports query params:  type, category, startDate, endDate, page, limit
const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

    // Build filter dynamically based on what the client sent
    const filter = {};
    if (type)     filter.type     = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    // Pagination: page 1 = first 10, page 2 = next 10, etc.
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip     = (pageNum - 1) * limitNum;

    // Run both queries in parallel for speed
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("createdBy", "name email")   // show who created it
        .sort({ date: -1 })                    // newest first
        .skip(skip)
        .limit(limitNum),
      Transaction.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      pagination: {
        total,
        page:       pageNum,
        limit:      limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
      transactions,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/transactions/:id ─────────────────────────────────
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    res.status(200).json({ success: true, transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/transactions/:id ─────────────────────────────────
const updateTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { amount, type, category, date, notes } = req.body;

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, notes },
      { new: true, runValidators: true }         // return updated doc + validate
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    res.status(200).json({ success: true, message: "Transaction updated.", transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/transactions/:id  (soft delete) ───────────────
//    Sets isDeleted = true  →  the record is hidden but not gone
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    res.status(200).json({ success: true, message: "Transaction deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
