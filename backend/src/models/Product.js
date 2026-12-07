const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      required: [true, "Variant color is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Variant price is required"],
      min: [0, "Variant price cannot be negative"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Variant stock cannot be negative"],
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [160, "Product name cannot exceed 160 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    fabric: {
      type: String,
      trim: true,
      default: "",
    },
    color: {
      type: String,
      trim: true,
      default: "Standard",
    },
    cut: {
      type: String,
      trim: true,
      default: "2.25m",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    mrp: {
      type: Number,
      min: [0, "MRP cannot be negative"],
    },
    costPerItem: {
      type: Number,
      min: [0, "Cost per item cannot be negative"],
    },
    image: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["Active", "Draft"],
      default: "Active",
    },
    productType: {
      type: String,
      trim: true,
      default: "Dupatta",
    },
    tags: {
      type: [String],
      default: [],
    },
    barcode: {
      type: String,
      trim: true,
      default: "",
    },
    trackQuantity: {
      type: Boolean,
      default: true,
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

productSchema.pre("save", function syncStockFields(next) {
  if (Array.isArray(this.variants) && this.variants.length > 0) {
    const variantStockTotal = this.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    if (this.isModified("variants") && !this.isModified("stock")) {
      this.stock = variantStockTotal;
    }
  }
  this.inStock = this.stock > 0;
  if (this.mrp === undefined || this.mrp === null) {
    this.mrp = this.price;
  }
  next();
});

productSchema.index({ createdAt: -1 });
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ status: 1, inStock: 1 });

module.exports = mongoose.model("Product", productSchema);
