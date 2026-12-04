const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getJwtSecret, requireAuth } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

const BCRYPT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function normalizePhone(raw) {
  if (!raw) return "";
  return String(raw).trim().replace(/\s+/g, "");
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, phone, password, businessName } = req.body || {};

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanPhone = normalizePhone(phone);
    const rawPassword = typeof password === "string" ? password : "";

    const errors = [];
    if (!cleanName || cleanName.length < 2) {
      errors.push("Name is required and must be at least 2 characters.");
    }
    if (!cleanEmail && !cleanPhone) {
      errors.push("Please provide at least an email address or a phone number.");
    }
    if (cleanEmail && !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      errors.push("Please provide a valid email address.");
    }
    if (cleanPhone && cleanPhone.replace(/\D/g, "").length < 7) {
      errors.push("Please provide a valid phone number.");
    }
    if (!rawPassword || rawPassword.length < 6) {
      errors.push("Password is required and must be at least 6 characters.");
    }

    if (errors.length > 0) {
      return next(new AppError("Invalid registration input", 400, errors));
    }

    const duplicateConditions = [];
    if (cleanEmail) duplicateConditions.push({ email: cleanEmail });
    if (cleanPhone) duplicateConditions.push({ phone: cleanPhone });

    const existing = await User.findOne({ $or: duplicateConditions });
    if (existing) {
      return next(
        new AppError("An account with this email or phone already exists.", 409)
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);

    const userDoc = {
      name: cleanName,
      passwordHash,
      businessName:
        typeof businessName === "string" && businessName.trim()
          ? businessName.trim()
          : "Retail Buyer",
      role: "buyer",
    };
    if (cleanEmail) userDoc.email = cleanEmail;
    if (cleanPhone) userDoc.phone = cleanPhone;

    const user = await User.create(userDoc);
    const token = signToken(user);

    return res.status(201).json({
      ok: true,
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login (supports email OR phone + password)
router.post("/login", async (req, res, next) => {
  try {
    const { emailOrPhone, identifier, email, phone, password } = req.body || {};
    const rawIdentifier = emailOrPhone || identifier || email || phone || "";
    const cleanIdentifier = String(rawIdentifier).trim();
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanIdentifier || !rawPassword) {
      return next(
        new AppError("Email/phone and password are required.", 400)
      );
    }

    const lowerIdentifier = cleanIdentifier.toLowerCase();
    const normalizedPhone = normalizePhone(cleanIdentifier);

    const user = await User.findOne({
      $or: [{ email: lowerIdentifier }, { phone: normalizedPhone }],
    }).select("+passwordHash");

    if (!user) {
      return next(new AppError("Invalid email/phone or password.", 401));
    }

    const isMatch = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!isMatch) {
      return next(new AppError("Invalid email/phone or password.", 401));
    }

    const token = signToken(user);

    return res.status(200).json({
      ok: true,
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me (verify current JWT)
router.get("/me", requireAuth, (req, res) => {
  res.status(200).json({
    ok: true,
    user: req.user.toSafeObject(),
  });
});

// PATCH /api/auth/password (authenticated user / admin updates password & optional email)
router.patch("/password", requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword, email } = req.body || {};

    if (!currentPassword || typeof currentPassword !== "string") {
      return next(new AppError("Current password is required.", 400));
    }
    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return next(new AppError("New password must be at least 6 characters long.", 400));
    }

    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user) {
      return next(new AppError("User account not found.", 404));
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return next(new AppError("Current password is incorrect.", 401));
    }

    if (email !== undefined && String(email).trim()) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
        return next(new AppError("Please provide a valid email address.", 400));
      }
      if (cleanEmail !== user.email) {
        const existing = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
        if (existing) {
          return next(new AppError("This email is already in use by another account.", 409));
        }
        user.email = cleanEmail;
      }
    }

    user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await user.save();

    return res.status(200).json({
      ok: true,
      message: "Password updated successfully.",
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
