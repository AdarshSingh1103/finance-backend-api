// ============================================================
//  src/controllers/dashboardController.js
//
//  Handles:
//    GET /api/dashboard/summary            – total income, expense, net balance
//    GET /api/dashboard/category-breakdown – spending/earning per category
//    GET /api/dashboard/monthly-trends     – month-by-month for a given year
//    GET /api/dashboard/recent             – latest N transactions
// ============================================================

const Transaction = require("../models/Transaction");

// ── GET /api/dashboard/summary ────────────────────────────────
const getSummary = async (req, res) => {
  try {
    // MongoDB aggregation: group by type and sum all amounts
    const totals = await Transaction.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id:   "$type",           // group separately for "income" and "expense"
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Convert array result → easy-to-read object
    const summary = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    totals.forEach(({ _id, total, count }) => {
      if (_id === "income") { summary.income = total; summary.incomeCount = count; }
      else                  { summary.expense = total; summary.expenseCount = count; }
    });

    summary.netBalance        = summary.income - summary.expense;
    summary.totalTransactions = summary.incomeCount + summary.expenseCount;

    res.status(200).json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/dashboard/category-breakdown ─────────────────────
const getCategoryBreakdown = async (req, res) => {
  try {
    const breakdown = await Transaction.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id:   { category: "$category", type: "$type" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Reshape array into nested object: { food: { expense: {...} }, salary: { income: {...} } }
    const result = {};
    breakdown.forEach(({ _id, total, count }) => {
      if (!result[_id.category]) result[_id.category] = {};
      result[_id.category][_id.type] = { total, count };
    });

    res.status(200).json({ success: true, categoryBreakdown: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/dashboard/monthly-trends?year=2024 ───────────────
const getMonthlyTrends = async (req, res) => {
  try {
    const year       = parseInt(req.query.year) || new Date().getFullYear();
    const startOfYear = new Date(`${year}-01-01`);
    const endOfYear   = new Date(`${year}-12-31T23:59:59`);

    const trends = await Transaction.aggregate([
      { $match: { isDeleted: false, date: { $gte: startOfYear, $lte: endOfYear } } },
      {
        $group: {
          _id:   { month: { $month: "$date" }, type: "$type" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.month": 1 } },
    ]);

    // Build all 12 months (fill zeros where no data exists)
    const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthly = MONTHS.map((name, i) => ({
      month:       name,
      monthNumber: i + 1,
      income:      0,
      expense:     0,
      net:         0,
    }));

    trends.forEach(({ _id, total }) => {
      const m = monthly[_id.month - 1];
      if (_id.type === "income") m.income  = total;
      else                        m.expense = total;
    });

    monthly.forEach((m) => { m.net = m.income - m.expense; });

    res.status(200).json({ success: true, year, monthlyTrends: monthly });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/dashboard/recent?limit=5 ────────────────────────
const getRecentActivity = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 5, 20);   // max 20

    const recent = await Transaction.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, count: recent.length, recent });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity };
