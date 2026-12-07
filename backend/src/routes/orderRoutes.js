const express = require("express");
const mongoose = require("mongoose");
const { Order, ORDER_STATUSES } = require("../models/Order");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const router = express.Router();

// POST /api/orders (logged-in buyer / authenticated user)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      items,
      payment,
      shippingAddress,
      notes,
      customerName,
      customerPhone,
      customerEmail,
      businessName,
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return next(new AppError("Order must contain at least one item.", 400));
    }

    const resolvedItems = [];
    for (let i = 0; i < items.length; i += 1) {
      const raw = items[i] || {};
      const qty = Number(raw.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return next(
          new AppError(`Item at index ${i} must have a positive integer qty.`, 400)
        );
      }

      let dbProduct = null;
      const refId = raw.product || raw.productId;
      if (refId) {
        if (mongoose.Types.ObjectId.isValid(refId)) {
          dbProduct = await Product.findById(refId);
        } else {
          dbProduct = await Product.findOne({ code: String(refId).trim().toUpperCase() });
        }
        if (!dbProduct) {
          return next(
            new AppError(`Referenced product not found for item at index ${i}.`, 404)
          );
        }
      }

      const name = (raw.name && String(raw.name).trim()) || dbProduct?.name;
      const price =
        dbProduct && raw.price === undefined
          ? Number(dbProduct.price)
          : Number(raw.price ?? dbProduct?.price);
      const image = (raw.image && String(raw.image).trim()) || dbProduct?.image || "";
      const code = (raw.code && String(raw.code).trim()) || dbProduct?.code || "";
      const fabric = (raw.fabric && String(raw.fabric).trim()) || dbProduct?.fabric || "";
      const cut = (raw.cut && String(raw.cut).trim()) || dbProduct?.cut || "2.25m";
      const color = (raw.color && String(raw.color).trim()) || dbProduct?.color || "";

      if (!name) {
        return next(new AppError(`Item at index ${i} is missing name.`, 400));
      }
      if (Number.isNaN(price) || price < 0) {
        return next(new AppError(`Item at index ${i} has an invalid price.`, 400));
      }

      resolvedItems.push({
        product: dbProduct ? dbProduct._id : undefined,
        code,
        name,
        price,
        qty,
        color,
        fabric,
        cut,
        image,
      });
    }

    const totalItems = resolvedItems.reduce((sum, it) => sum + it.qty, 0);
    const total = resolvedItems.reduce((sum, it) => sum + it.price * it.qty, 0);

    const order = await Order.create({
      user: req.user._id,
      customerName: customerName ? String(customerName).trim() : req.user.name,
      customerPhone: customerPhone ? String(customerPhone).trim() : req.user.phone || "",
      customerEmail: customerEmail ? String(customerEmail).trim().toLowerCase() : req.user.email || "",
      businessName: businessName ? String(businessName).trim() : req.user.businessName || "",
      shippingAddress: shippingAddress ? String(shippingAddress).trim() : "",
      items: resolvedItems,
      totalItems,
      total,
      payment: payment ? String(payment).trim() : "COD / Pending Verification",
      status: "Placed",
      statusHistory: [
        {
          status: "Placed",
          note: "Order placed",
          updatedBy: req.user._id,
          timestamp: new Date(),
        },
      ],
      notes: notes ? String(notes).trim() : "",
    });

    return res.status(201).json({
      ok: true,
      order,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/my (logged-in buyer's own orders only)
router.get("/my", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "name code price image category")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      ok: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders (admin only - all orders)
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All") {
      if (!ORDER_STATUSES.includes(req.query.status)) {
        return next(
          new AppError(
            `Invalid status filter. Allowed values: ${ORDER_STATUSES.join(", ")}`,
            400
          )
        );
      }
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone businessName role")
      .populate("items.product", "name code price image category")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      ok: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/orders/:id/status (admin only)
router.patch("/:id/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status, note, courier, trackingId, expected } = req.body || {};

    if (!status || !ORDER_STATUSES.includes(status)) {
      return next(
        new AppError(
          `Invalid status. Status must be one of: ${ORDER_STATUSES.join(", ")}`,
          400
        )
      );
    }

    let order = null;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      order = await Order.findById(req.params.id);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: String(req.params.id).trim() });
    }
    if (!order) {
      return next(new AppError("Order not found.", 404));
    }

    order.status = status;
    if (courier !== undefined) order.courier = String(courier).trim();
    if (trackingId !== undefined) order.trackingId = String(trackingId).trim();
    if (expected !== undefined) order.expected = String(expected).trim();

    order.statusHistory.push({
      status,
      note: note ? String(note).trim() : `Status updated to ${status}`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });

    await order.save();

    return res.status(200).json({
      ok: true,
      order,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/orders/:id (admin only)
router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    let order = null;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      order = await Order.findById(req.params.id);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: String(req.params.id).trim() });
    }
    if (!order) {
      return next(new AppError("Order not found.", 404));
    }

    await order.deleteOne();
    return res.status(200).json({
      ok: true,
      message: "Order deleted successfully.",
      id: order._id,
      orderNumber: order.orderNumber,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
