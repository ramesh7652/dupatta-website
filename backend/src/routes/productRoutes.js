const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");
const { getCache, setCache, invalidateCache } = require("../utils/cache");

const router = express.Router();

function buildProductPayload(body = {}, isCreate = false) {
  const payload = {};

  if (body.code !== undefined) payload.code = String(body.code).trim().toUpperCase();
  if (body.name !== undefined) payload.name = String(body.name).trim();

  // Accept either `category` or frontend's `cat`
  const rawCategory = body.category !== undefined ? body.category : body.cat;
  if (rawCategory !== undefined) payload.category = String(rawCategory).trim();

  if (body.fabric !== undefined) payload.fabric = String(body.fabric).trim();
  if (body.color !== undefined) payload.color = String(body.color).trim();
  if (body.cut !== undefined) payload.cut = String(body.cut).trim();
  if (body.price !== undefined) payload.price = Number(body.price);
  if (body.mrp !== undefined) payload.mrp = Number(body.mrp);
  if (body.costPerItem !== undefined) payload.costPerItem = Number(body.costPerItem);
  if (body.image !== undefined) payload.image = String(body.image).trim();
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.stock !== undefined) payload.stock = Number(body.stock);
  if (body.inStock !== undefined) payload.inStock = Boolean(body.inStock);
  if (body.status !== undefined) payload.status = String(body.status).trim();
  if (body.productType !== undefined) payload.productType = String(body.productType).trim();
  if (body.barcode !== undefined) payload.barcode = String(body.barcode).trim();
  if (body.trackQuantity !== undefined) payload.trackQuantity = Boolean(body.trackQuantity);

  if (body.tags !== undefined) {
    if (Array.isArray(body.tags)) {
      payload.tags = body.tags.map((t) => String(t).trim()).filter(Boolean);
    } else if (typeof body.tags === "string") {
      payload.tags = body.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }

  if (Array.isArray(body.variants)) {
    payload.variants = body.variants.map((v, idx) => ({
      id: v.id ? String(v.id).trim() : `${payload.code || "VAR"}-v${idx + 1}`,
      color: String(v.color || "Standard").trim(),
      price: Number(v.price ?? payload.price ?? 0),
      stock: Number(v.stock ?? 0),
      image: String(v.image || payload.image || "").trim(),
    }));
  }

  if (isCreate) {
    const errors = [];
    if (!payload.name) errors.push("Product name is required.");
    if (!payload.category) errors.push("Product category is required.");
    if (payload.price === undefined || Number.isNaN(payload.price) || payload.price < 0) {
      errors.push("Valid non-negative price is required.");
    }
    if (!payload.image) errors.push("Product image URL is required.");
    if (payload.stock !== undefined && (Number.isNaN(payload.stock) || payload.stock < 0)) {
      errors.push("Stock must be a non-negative number.");
    }
    if (errors.length > 0) {
      throw new AppError("Invalid product data", 400, errors);
    }
  } else {
    if (payload.price !== undefined && (Number.isNaN(payload.price) || payload.price < 0)) {
      throw new AppError("Price must be a non-negative number.", 400);
    }
    if (payload.stock !== undefined && (Number.isNaN(payload.stock) || payload.stock < 0)) {
      throw new AppError("Stock must be a non-negative number.", 400);
    }
  }

  return payload;
}

async function findProductByIdOrCode(idParam, lean = false) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const q = Product.findById(idParam);
    const byId = lean ? await q.lean() : await q;
    if (byId) return byId;
  }
  const q2 = Product.findOne({ code: String(idParam).trim().toUpperCase() });
  return lean ? q2.lean() : q2;
}

// GET /api/products (public)
router.get("/", async (req, res, next) => {
  try {
    const { category, search, inStock, status } = req.query;
    const cacheKey = `products:list:${category || ""}:${search || ""}:${inStock || ""}:${status || ""}`;
    const cached = getCache(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const filter = {};

    if (category && category !== "All") {
      filter.category = new RegExp(`^${String(category).trim()}$`, "i");
    }
    if (status) {
      filter.status = String(status).trim();
    }
    if (inStock === "true") {
      filter.inStock = true;
    } else if (inStock === "false") {
      filter.inStock = false;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: regex },
        { code: regex },
        { category: regex },
        { fabric: regex },
        { description: regex },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    const payload = {
      ok: true,
      count: products.length,
      products,
    };
    setCache(cacheKey, payload, 300_000);
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id (public)
router.get("/:id", async (req, res, next) => {
  try {
    const cacheKey = `products:one:${String(req.params.id).trim()}`;
    const cached = getCache(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=0, must-revalidate");
      res.set("X-Cache", "HIT");
      return res.status(200).json(cached);
    }

    const product = await findProductByIdOrCode(req.params.id, true);
    if (!product) {
      return next(new AppError("Product not found.", 404));
    }
    const payload = {
      ok: true,
      product,
    };
    setCache(cacheKey, payload, 300_000);
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    res.set("X-Cache", "MISS");
    return res.status(200).json(payload);
  } catch (err) {
    return next(err);
  }
});

// POST /api/products (admin only)
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const payload = buildProductPayload(req.body, true);
    const product = await Product.create(payload);
    invalidateCache("products:");
    return res.status(201).json({
      ok: true,
      product,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/products/:id (admin only)
router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await findProductByIdOrCode(req.params.id);
    if (!product) {
      return next(new AppError("Product not found.", 404));
    }

    const updates = buildProductPayload(req.body, false);
    if (Object.keys(updates).length === 0) {
      return next(new AppError("No valid fields provided for update.", 400));
    }

    Object.assign(product, updates);
    await product.save();
    invalidateCache("products:");

    return res.status(200).json({
      ok: true,
      product,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/products/:id (admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await findProductByIdOrCode(req.params.id);
    if (!product) {
      return next(new AppError("Product not found.", 404));
    }

    await product.deleteOne();
    invalidateCache("products:");
    return res.status(200).json({
      ok: true,
      message: "Product deleted successfully.",
      id: product._id,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
