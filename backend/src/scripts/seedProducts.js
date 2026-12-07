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
  {
    code: "ADH-03",
    name: "Najmin Sequence Strips Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Black",
    cut: "2.25m",
    price: 479,
    mrp: 749,
    costPerItem: 295,
    image: "/images/3.jpeg",
    description:
      "Dark chocolate and black shade woven with lustrous sequence strip patterns.",
    stock: 36,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Sequence", "Festive"],
    variants: [
      { id: "ADH-03-v1", color: "Black", price: 479, stock: 22, image: "/images/3.jpeg" },
      { id: "ADH-03-v2", color: "Wine Maroon", price: 479, stock: 14, image: "/images/17.jpeg" },
    ],
  },
  {
    code: "ADH-04",
    name: "Najmin Silver Sequence Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Navy",
    cut: "2.25m",
    price: 469,
    mrp: 729,
    costPerItem: 290,
    image: "/images/4.jpeg",
    description:
      "Royal navy and sky blue base accented with shimmering silver sequence rows.",
    stock: 42,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Sequence", "Navy"],
    variants: [
      { id: "ADH-04-v1", color: "Navy", price: 469, stock: 24, image: "/images/4.jpeg" },
      { id: "ADH-04-v2", color: "Silver White", price: 469, stock: 18, image: "/images/1.jpeg" },
    ],
  },
  {
    code: "ADH-05",
    name: "Najmin Plain Shaded Ombre Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Yellow",
    cut: "2.25m",
    price: 299,
    mrp: 499,
    costPerItem: 175,
    image: "/images/5.jpeg",
    description:
      "Vibrant yellow-gold gradient two-tone ombre plain dupatta drape.",
    stock: 95,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Ombre", "Daily Wear"],
    variants: [
      { id: "ADH-05-v1", color: "Yellow", price: 299, stock: 40, image: "/images/5.jpeg" },
      { id: "ADH-05-v2", color: "Rani Pink", price: 299, stock: 35, image: "/images/9.jpeg" },
      { id: "ADH-05-v3", color: "Mint Green", price: 299, stock: 20, image: "/images/net-embroidered.jpg" },
    ],
  },
  {
    code: "ADH-22",
    name: "Najmin Plain Arco Border Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Red",
    cut: "2.25m",
    price: 329,
    mrp: 529,
    costPerItem: 195,
    image: "/images/6.jpeg",
    description:
      "Festive crimson red base with 4-side Arco embroidered cut-work scallop border with plain weave.",
    stock: 47,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Arco Border", "Festive"],
    variants: [
      { id: "ADH-22-v1", color: "Red", price: 329, stock: 28, image: "/images/6.jpeg" },
      { id: "ADH-22-v2", color: "Maroon", price: 329, stock: 19, image: "/images/phulkari-red.jpg" },
    ],
  },
  {
    code: "ADH-07",
    name: "Cotton 2-Side Lace Border Dupatta",
    category: "Cotton",
    fabric: "Pure Cotton",
    color: "Red",
    cut: "2.25m",
    price: 349,
    mrp: 549,
    costPerItem: 210,
    image: "/images/7.jpeg",
    description:
      "Breathable pure cotton red dupatta with multi-colour 2-side lace border.",
    stock: 50,
    status: "Active",
    productType: "Dupatta",
    tags: ["Cotton", "Lace Border", "Daily Wear"],
    variants: [
      { id: "ADH-07-v1", color: "Red", price: 349, stock: 50, image: "/images/7.jpeg" },
    ],
  },
  {
    code: "ADH-09",
    name: "Najmin Pompom Lace Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Pink",
    cut: "2.25m",
    price: 389,
    mrp: 599,
    costPerItem: 235,
    image: "/images/9.jpeg",
    description:
      "Festive colourful bright pink pompom fringe trim with subtle texture.",
    stock: 45,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Pompom", "Festive"],
    variants: [
      { id: "ADH-09-v1", color: "Pink", price: 389, stock: 45, image: "/images/9.jpeg" },
    ],
  },
  {
    code: "ADH-10",
    name: "Najmin Mustard 2-Side Lace Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Yellow",
    cut: "2.25m",
    price: 399,
    mrp: 619,
    costPerItem: 245,
    image: "/images/10.jpeg",
    description:
      "Warm mustard yellow dupatta finished with elaborate 2-side lace.",
    stock: 40,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Lace Border", "Haldi"],
    variants: [
      { id: "ADH-10-v1", color: "Yellow", price: 399, stock: 40, image: "/images/10.jpeg" },
    ],
  },
  {
    code: "ADH-11",
    name: "Najmin Gold Gota Patti Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 569,
    mrp: 899,
    costPerItem: 350,
    image: "/images/15.jpeg",
    description:
      "Traditional Rajasthani gold gota patti ribbon work border.",
    stock: 35,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Gota Patti", "Wedding"],
    variants: [
      { id: "ADH-11-v1", color: "Gold", price: 569, stock: 35, image: "/images/15.jpeg" },
    ],
  },
  {
    code: "ADH-13",
    name: "Najmin Stone Bundi Moti Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 549,
    mrp: 879,
    costPerItem: 340,
    image: "/images/13.jpeg",
    description:
      "Sparkling gold stone work & bundi moti pearl embellishments throughout.",
    stock: 32,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Stone Work", "Bundi Moti"],
    variants: [
      { id: "ADH-13-v1", color: "Gold", price: 549, stock: 32, image: "/images/13.jpeg" },
    ],
  },
  {
    code: "ADH-14",
    name: "Najmin All-Over Sequence Work Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "White / Silver",
    cut: "2.25m",
    price: 599,
    mrp: 949,
    costPerItem: 375,
    image: "/images/14.jpeg",
    description:
      "Dense, glittering silver-white all-over sequence work designed for wedding & festive looks.",
    stock: 30,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Sequence", "Bridal"],
    variants: [
      { id: "ADH-14-v1", color: "White / Silver", price: 599, stock: 30, image: "/images/14.jpeg" },
    ],
  },
  {
    code: "ADH-16",
    name: "Chinon Printed Designer Lace Dupatta",
    category: "Chinon",
    fabric: "Chinon Silk",
    color: "Pink",
    cut: "2.25m",
    price: 619,
    mrp: 999,
    costPerItem: 390,
    image: "/images/16.jpeg",
    description:
      "Soft printed Chinon fabric enriched with pink floral motifs and premium designer lace borders.",
    stock: 28,
    status: "Active",
    productType: "Dupatta",
    tags: ["Chinon", "Printed", "Lace Border"],
    variants: [
      { id: "ADH-16-v1", color: "Pink", price: 619, stock: 28, image: "/images/16.jpeg" },
    ],
  },
  {
    code: "ADH-17",
    name: "Najmin Multi-Work Embellished Dupatta",
    category: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 649,
    mrp: 1049,
    costPerItem: 410,
    image: "/images/17.jpeg",
    description:
      "Masterpiece mixed embellishment blending gold thread, zari, and stone detailing.",
    stock: 25,
    status: "Active",
    productType: "Dupatta",
    tags: ["Najmin", "Bridal", "Zari"],
    variants: [
      { id: "ADH-17-v1", color: "Gold", price: 649, stock: 25, image: "/images/17.jpeg" },
    ],
  },
  {
    code: "ADH-19",
    name: "Designer Net Embroidered Mint Dupatta",
    category: "Net",
    fabric: "Net Silk",
    color: "Green",
    cut: "2.25m",
    price: 459,
    mrp: 749,
    costPerItem: 285,
    image: "/images/net-embroidered.jpg",
    description:
      "Refreshing mint green soft net dupatta adorned with intricate floral thread embroidery & scallop border.",
    stock: 38,
    status: "Active",
    productType: "Dupatta",
    tags: ["Net", "Embroidery", "Festive"],
    variants: [
      { id: "ADH-19-v1", color: "Green", price: 459, stock: 38, image: "/images/net-embroidered.jpg" },
    ],
  },
  {
    code: "ADH-23",
    name: "Traditional Bandhani Rani Pink Dupatta",
    category: "Bandhani",
    fabric: "Georgette Bandhani",
    color: "Pink",
    cut: "2.25m",
    price: 449,
    mrp: 749,
    costPerItem: 280,
    image: "/images/bandhani-pink.jpg",
    description:
      "Vibrant rani pink ethnic bandhani dupatta with classic white dot tie-dye resist motifs and golden border.",
    stock: 44,
    status: "Active",
    productType: "Dupatta",
    tags: ["Bandhani", "Festive", "Rani Pink"],
    variants: [
      { id: "ADH-23-v1", color: "Pink", price: 449, stock: 44, image: "/images/bandhani-pink.jpg" },
    ],
  },
  {
    code: "ADH-24",
    name: "Pure Chiffon Gota Patti Handwork Dupatta",
    category: "Chiffon",
    fabric: "Pure Chiffon",
    color: "Pink",
    cut: "2.25m",
    price: 579,
    mrp: 929,
    costPerItem: 360,
    image: "/images/chiffon-gotapatti.jpg",
    description:
      "Featherlight pure chiffon drape highlighted with delicate handmade gota patti flowers and foil mirror touches.",
    stock: 34,
    status: "Active",
    productType: "Dupatta",
    tags: ["Chiffon", "Gota Patti", "Wedding"],
    variants: [
      { id: "ADH-24-v1", color: "Pink", price: 579, stock: 34, image: "/images/chiffon-gotapatti.jpg" },
    ],
  },
  {
    code: "ADH-25",
    name: "Handloom Kota Doria Zari Border Dupatta",
    category: "Kota",
    fabric: "Kota Doria",
    color: "Gold",
    cut: "2.25m",
    price: 389,
    mrp: 649,
    costPerItem: 240,
    image: "/images/kota-doria.jpg",
    description:
      "Airy traditional square-check woven Kota Doria fabric with an exquisite shimmering woven zari border.",
    stock: 48,
    status: "Active",
    productType: "Dupatta",
    tags: ["Kota", "Handloom", "Zari"],
    variants: [
      { id: "ADH-25-v1", color: "Gold", price: 389, stock: 48, image: "/images/kota-doria.jpg" },
    ],
  },
  {
    code: "ADH-26",
    name: "Traditional Amritsari Phulkari Embroidered Dupatta",
    category: "Phulkari",
    fabric: "Chanderi Silk",
    color: "Red",
    cut: "2.3m",
    price: 629,
    mrp: 1099,
    costPerItem: 395,
    image: "/images/phulkari-red.jpg",
    description:
      "Heavy Punjabi heritage Bagh phulkari needlework with geometric silk floss thread embroidery on rich red base.",
    stock: 26,
    status: "Active",
    productType: "Dupatta",
    tags: ["Phulkari", "Bridal", "Heritage"],
    variants: [
      { id: "ADH-26-v1", color: "Red", price: 629, stock: 26, image: "/images/phulkari-red.jpg" },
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
