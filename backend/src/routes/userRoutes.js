const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

const BCRYPT_ROUNDS = 10;

function normalizePhone(raw) {
  if (!raw) return "";
  return String(raw).trim().replace(/\s+/g, "");
}

// GET /api/users (admin only - list all customers & admins)
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search && String(req.query.search).trim()) {
      const escaped = String(req.query.search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { businessName: regex },
      ];
    }

    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      ok: true,
      count: users.length,
      users: users.map((u) => ({
        id: u._id,
        _id: u._id,
        name: u.name,
        email: u.email || "",
        phone: u.phone || "",
        businessName: u.businessName,
        role: u.role,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/users (admin only - create a customer / buyer account)
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, email, phone, businessName, role, password } = req.body || {};

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanPhone = normalizePhone(phone);
    const rawPassword = typeof password === "string" ? password : "";
    const targetRole = role === "admin" ? "admin" : "buyer";

    const errors = [];
    if (!cleanName || cleanName.length < 2) {
      errors.push("Name is required and must be at least 2 characters.");
    }
    if (!cleanEmail && !cleanPhone) {
      errors.push("Please provide at least an email or phone number.");
    }
    if (cleanEmail && !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      errors.push("Please provide a valid email address.");
    }
    if (!rawPassword || rawPassword.length < 6) {
      errors.push("Password is required and must be at least 6 characters.");
    }
    if (errors.length > 0) {
      return next(new AppError("Invalid customer data", 400, errors));
    }

    const dupConditions = [];
    if (cleanEmail) dupConditions.push({ email: cleanEmail });
    if (cleanPhone) dupConditions.push({ phone: cleanPhone });

    const existing = await User.findOne({ $or: dupConditions });
    if (existing) {
      return next(
        new AppError("A user with this email or phone already exists.", 409)
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
    const doc = {
      name: cleanName,
      passwordHash,
      businessName:
        typeof businessName === "string" && businessName.trim()
          ? businessName.trim()
          : "Retail Boutique",
      role: targetRole,
    };
    if (cleanEmail) doc.email = cleanEmail;
    if (cleanPhone) doc.phone = cleanPhone;

    const created = await User.create(doc);
    return res.status(201).json({
      ok: true,
      user: created.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/users/:id (admin only - remove a buyer account)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Invalid user ID.", 400));
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError("User not found.", 404));
    }

    if (user._id.toString() === req.user._id.toString()) {
      return next(new AppError("You cannot delete your own account.", 400));
    }
    if (user.role === "admin") {
      return next(new AppError("Admin accounts cannot be deleted here.", 403));
    }

    await user.deleteOne();
    return res.status(200).json({
      ok: true,
      message: "Customer deleted successfully.",
      id: user._id,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
