// ============================================================
//  src/routes/dashboardRoutes.js
//
//  recent       → all roles (viewer can see recent activity)
//  summary      → analyst + admin
//  breakdown    → analyst + admin
//  trends       → analyst + admin
// ============================================================

const express = require("express");
const {
  getSummary, getCategoryBreakdown,
  getMonthlyTrends, getRecentActivity,
} = require("../controllers/dashboardController");
const { protect }   = require("../middleware/auth");
const { roleGuard } = require("../middleware/roleGuard");

const router = express.Router();

router.use(protect);   // all dashboard routes need a valid token

router.get("/recent",             getRecentActivity);                           // all roles
router.get("/summary",            roleGuard("analyst","admin"), getSummary);
router.get("/category-breakdown", roleGuard("analyst","admin"), getCategoryBreakdown);
router.get("/monthly-trends",     roleGuard("analyst","admin"), getMonthlyTrends);

module.exports = router;
