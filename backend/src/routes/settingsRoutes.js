const express = require("express");
const { Settings, DEFAULT_SETTINGS } = require("../models/Settings");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

// GET /api/settings (public - storefront & admin read store profile)
router.get("/", async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: "store_profile" }).lean();
    if (!settings) {
      settings = { ...DEFAULT_SETTINGS };
    }
    return res.status(200).json({
      ok: true,
      settings,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/settings (admin only - update store profile)
router.put("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "slogan",
      "tagline",
      "description",
      "whatsapp",
      "phone",
      "phoneDisplay",
      "email",
      "gstin",
      "address",
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = String(req.body[field]).trim();
      }
    });

    if (updates.name !== undefined && !updates.name) {
      return next(new AppError("Shop name cannot be empty.", 400));
    }

    const settings = await Settings.findOneAndUpdate(
      { key: "store_profile" },
      { $set: { key: "store_profile", ...updates } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      ok: true,
      settings,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
