// ============================================================
//  src/routes/userRoutes.js  –  All routes: Admin only
//
//    GET    /api/users
//    GET    /api/users/:id
//    PATCH  /api/users/:id/role
//    PATCH  /api/users/:id/status
//    DELETE /api/users/:id
// ============================================================

const express = require("express");
const { body } = require("express-validator");
const {
  getAllUsers, getUserById,
  updateUserRole, updateUserStatus, deleteUser,
} = require("../controllers/userController");
const { protect }    = require("../middleware/auth");
const { roleGuard }  = require("../middleware/roleGuard");

const router = express.Router();

// Apply protect + roleGuard("admin") to ALL routes in this file
router.use(protect, roleGuard("admin"));

router.get("/",    getAllUsers);
router.get("/:id", getUserById);

router.patch("/:id/role",
  [body("role").isIn(["viewer","analyst","admin"]).withMessage("Invalid role")],
  updateUserRole
);

router.patch("/:id/status",
  [body("isActive").isBoolean().withMessage("isActive must be true or false")],
  updateUserStatus
);

router.delete("/:id", deleteUser);

module.exports = router;
