// ============================================================
//  src/middleware/roleGuard.js  –  Role-based access control
//
//  Usage: roleGuard("admin")              → admin only
//         roleGuard("admin", "analyst")   → admin OR analyst
//
//  Always use AFTER protect middleware so req.user is set.
//  Example: router.post("/", protect, roleGuard("admin"), handler)
// ============================================================

const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {

    // protect middleware must run first
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated." });
    }

    // Check if user's role is in the allowed list
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(" or ")}.  Your role: ${req.user.role}.`,
      });
    }

    next();
  };
};

module.exports = { roleGuard };
