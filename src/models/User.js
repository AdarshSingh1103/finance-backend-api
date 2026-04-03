// ============================================================
//  src/models/User.js  –  User schema & model
//
//  Fields:
//    name      – display name
//    email     – unique login identifier
//    password  – stored as bcrypt hash (never plain text)
//    role      – viewer | analyst | admin
//    isActive  – admin can deactivate accounts
// ============================================================

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, "Name is required"],
      trim:      true,
      minlength: [2,  "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type:     String,
      required: [true, "Email is required"],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type:      String,
      required:  [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select:    false,   // never included in query results by default
    },
    role: {
      type:    String,
      enum:    ["viewer", "analyst", "admin"],
      default: "viewer",
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  { timestamps: true }   // adds createdAt + updatedAt automatically
);

// ── Hash password before every save ──────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();  // skip if password unchanged
  const salt    = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Helper method: compare plain password with stored hash ───
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);
