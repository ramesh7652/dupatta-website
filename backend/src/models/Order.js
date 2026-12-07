const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "Placed",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
    code: {
      type: String,
      trim: true,
      default: "",
    },
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Item price is required"],
      min: [0, "Item price cannot be negative"],
    },
    qty: {
      type: Number,
      required: [true, "Item quantity is required"],
      min: [1, "Item quantity must be at least 1"],
    },
    color: {
      type: String,
      trim: true,
      default: "",
    },
    fabric: {
      type: String,
      trim: true,
      default: "",
    },
    cut: {
      type: String,
      trim: true,
      default: "2.25m",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: {
        values: ORDER_STATUSES,
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      },
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

function generateOrderNumber() {
  return `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
}

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      default: generateOrderNumber,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      index: true,
    },
    customerName: {
      type: String,
      trim: true,
      default: "",
    },
    customerPhone: {
      type: String,
      trim: true,
      default: "",
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    businessName: {
      type: String,
      trim: true,
      default: "",
    },
    shippingAddress: {
      type: String,
      trim: true,
      default: "",
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    totalItems: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: [true, "Order total is required"],
      min: [0, "Order total cannot be negative"],
    },
    payment: {
      type: String,
      trim: true,
      default: "COD / Pending Verification",
    },
    status: {
      type: String,
      enum: {
        values: ORDER_STATUSES,
        message: `Order status must be one of: ${ORDER_STATUSES.join(", ")}`,
      },
      default: "Placed",
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    courier: {
      type: String,
      trim: true,
      default: "",
    },
    trackingId: {
      type: String,
      trim: true,
      default: "",
    },
    expected: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.pre("validate", function computeTotals(next) {
  if (Array.isArray(this.items) && this.items.length > 0) {
    this.totalItems = this.items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    if (this.total === undefined || this.total === null) {
      this.total = this.items.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
        0
      );
    }
  }
  next();
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

module.exports = {
  Order: mongoose.model("Order", orderSchema),
  ORDER_STATUSES,
};
