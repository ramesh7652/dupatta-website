const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const Product = require("../models/Product");

const SAMPLE_PRODUCTS = [
  {
    code: "ADH-01",
    name: "Najmin Sequence Jhallar Cut Work Dupatta",
    category: "Najmin",
    fabric: "Najmin (Chiffon)",
    color: "White / Silver",
    cut: "2.25m",
    price: 499,
    mrp: 799,
    costPerItem: 310,
    image: "/images/1.jpeg",
    description:
      "Premium silver-white sequence embroidery with vertical floral lace detailing and jhallar tassel borders.",
    stock: 58,
    status: "Active",
    productType: "Dupatta",
    tags: ["Festive", "Surat Mill", "Sequence", "Bestseller"],
    variants: [
      { id: "ADH-01-v1", color: "White / Silver", price: 499, stock: 25, image: "/images/1.jpeg" },
      { id: "ADH-01-v2", color: "Rani Pink", price: 499, stock: 18, image: "/images/8.jpeg" },
      { id: "ADH-01-v3", color: "Golden Yellow", price: 499, stock: 15, image: "/images/5.jpeg" },
    ],
  },
  {
    code: "ADH-02",
    name: "Najmin Zari Butta Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 449,
    mrp: 699,
    costPerItem: 280,
    image: "/images/2.jpeg",
    description:
      "Rich gold zari floral butta embroidery on shimmering lightweight sheer fabric.",
    stock: 66,
    status: "Active",
    productType: "Dupatta",
    tags: ["Zari", "Festive", "Surat Mill"],
    variants: [
      { id: "ADH-02-v1", color: "Gold", price: 449, stock: 30, image: "/images/2.jpeg" },
      { id: "ADH-02-v2", color: "Royal Navy", price: 469, stock: 20, image: "/images/4.jpeg" },
      { id: "ADH-02-v3", color: "Festive Red", price: 449, stock: 16, image: "/images/6.jpeg" },
    ],
  },
  {
    code: "ADH-08",
    name: "Chinon 2-Side Lace Border Dupatta",
    category: "Chinon",
    fabric: "Chinon Silk",
    color: "Rani Pink",
    cut: "2.25m",
    price: 529,
    mrp: 849,
    costPerItem: 340,
    image: "/images/8.jpeg",
    description:
      "Fluid designer Chinon silk dupatta finished with delicate scalloped lace borders.",
    stock: 40,
    status: "Active",
    productType: "Dupatta",
    tags: ["Chinon", "Lace Border", "Wedding"],
    variants: [
      { id: "ADH-08-v1", color: "Rani Pink", price: 529, stock: 40, image: "/images/8.jpeg" },
    ],
  },
  {
    code: "ADH-15",
    name: "Pure Cotton Hand-Block Print Dupatta",
    category: "Cotton",
    fabric: "Pure Mulmul Cotton",
    color: "Ivory / Off-White",
    cut: "2.25m",
    price: 349,
    mrp: 549,
    costPerItem: 210,
    image: "/images/cotton-blockprint.jpg",
    description:
      "Breathable off-white pure mulmul cotton dupatta adorned with handcrafted block print borders.",
    stock: 75,
    status: "Active",
    productType: "Dupatta",
    tags: ["Cotton", "Daily Wear", "Hand-Block"],
    variants: [
      { id: "ADH-15-v1", color: "Ivory / Off-White", price: 349, stock: 75, image: "/images/cotton-blockprint.jpg" },
    ],
  },
  {
    code: "ADH-18",
    name: "Banarasi Katan Silk Zari Jaal Dupatta",
    category: "Banarasi",
    fabric: "Banarasi Silk",
    color: "Royal Maroon / Gold",
    cut: "2.25m",
    price: 799,
    mrp: 1299,
    costPerItem: 520,
    image: "/images/banarasi-silk.jpg",
    description:
      "Royal Banarasi katan silk dupatta woven with intricate golden zari floral jaal and rich pallu borders.",
    stock: 28,
    status: "Active",
    productType: "Dupatta",
    tags: ["Bridal", "Banarasi", "Zari"],
    variants: [
      { id: "ADH-18-v1", color: "Royal Maroon / Gold", price: 799, stock: 28, image: "/images/banarasi-silk.jpg" },
    ],
  },
  {
    code: "ADH-20",
    name: "Jaipuri Bandhani Festive Dupatta",
    category: "Bandhani",
    fabric: "Bandhani Silk Blend",
    color: "Mustard Yellow",
    cut: "2.25m",
    price: 459,
    mrp: 699,
    costPerItem: 290,
    image: "/images/bandhani-mustard.jpg",
    description:
      "Authentic Rajasthani tie-and-dye Bandhani pattern in radiant festive mustard yellow with zari border.",
    stock: 50,
    status: "Active",
    productType: "Dupatta",
    tags: ["Bandhani", "Haldi", "Festive"],
    variants: [
      { id: "ADH-20-v1", color: "Mustard Yellow", price: 459, stock: 50, image: "/images/bandhani-mustard.jpg" },
    ],
  },
];

async function seedProducts() {
  try {
    await connectDB();

    let created = 0;
    let updated = 0;

    for (const item of SAMPLE_PRODUCTS) {
      const existing = await Product.findOne({ code: item.code });
      if (existing) {
        Object.assign(existing, item);
        await existing.save();
        updated += 1;
      } else {
        await Product.create(item);
        created += 1;
      }
    }

    console.log(`Seed complete: ${created} created, ${updated} updated (${SAMPLE_PRODUCTS.length} total sample products).`);
  } catch (err) {
    console.error("Failed to seed products:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
