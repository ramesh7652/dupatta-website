const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { connectDB } = require("../config/db");
const User = require("../models/User");

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "Amardeep Admin").trim();
  const phone = (process.env.ADMIN_PHONE || "").trim();

  if (!email || !password) {
    console.error(
      "Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before running seed:admin."
    );
    process.exit(1);
  }

  if (password.length < 6) {
    console.error("Error: ADMIN_PASSWORD must be at least 6 characters long.");
    process.exit(1);
  }

  try {
    await connectDB();

    const passwordHash = await bcrypt.hash(password, 10);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.name = name;
      existing.role = "admin";
      existing.passwordHash = passwordHash;
      if (phone) existing.phone = phone;
      existing.businessName = "Amardeep Dupatta House";
      await existing.save();
      console.log(`Admin account updated: ${email}`);
    } else {
      const doc = {
        name,
        email,
        passwordHash,
        role: "admin",
        businessName: "Amardeep Dupatta House",
      };
      if (phone) doc.phone = phone;
      await User.create(doc);
      console.log(`Admin account created: ${email}`);
    }
  } catch (err) {
    console.error("Failed to seed admin:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
