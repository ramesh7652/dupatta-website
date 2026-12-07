const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const { connectDB } = require("./config/db");
const Product = require("./models/Product");
const { Settings, DEFAULT_SETTINGS } = require("./models/Settings");
const { setCache } = require("./utils/cache");

const PORT = Number(process.env.PORT) || 5000;

async function warmPublicCache() {
  try {
    const [products, settingsDoc] = await Promise.all([
      Product.find({}).sort({ createdAt: -1 }).lean(),
      Settings.findOne({ key: "store_profile" }).lean(),
    ]);
    setCache("products:list::::", { ok: true, count: products.length, products }, 300_000);
    setCache(
      "settings:store_profile",
      { ok: true, settings: settingsDoc || { ...DEFAULT_SETTINGS } },
      300_000
    );
  } catch {
    // Non-fatal: requests will populate cache on demand
  }
}

async function startServer() {
  try {
    await connectDB();
  } catch (err) {
    console.error("Failed to connect to MongoDB on startup:", err.message);
    console.error(
      "Make sure local MongoDB is running at",
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/amardeep_dupatta"
    );
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Amardeep backend server listening on http://localhost:${PORT}`);
    warmPublicCache();
  });
}

startServer();
