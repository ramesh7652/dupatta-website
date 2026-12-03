const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const { connectDB } = require("./config/db");

const PORT = Number(process.env.PORT) || 5000;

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
  });
}

startServer();
