const mongoose = require("mongoose");

const DEFAULT_SETTINGS = {
  key: "store_profile",
  name: "Amardeep Dupatta House",
  slogan: "Style Bhi · Design Bhi · Fashion Bhi",
  tagline: "Surat's Premier Wholesale & Retail Dupatta Destination",
  description:
    "Specialists in Najmin, Chinon, and Cotton dupattas with sequence work, gota patti, lace borders & bundi moti.",
  whatsapp: "918696386967",
  phone: "+919998350609",
  phoneDisplay: "+91 99983 50609 (Prakash Bhai)",
  email: "office.adhsrt@gmail.com",
  gstin: "24AIXPP7060J1ZL",
  address:
    "Kashi Market, L-512/513, Ring Road, opp. Hariom Market, Moti Begumwadi, New Textile Market, Surat, Gujarat 395002",
};

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "store_profile",
    },
    name: {
      type: String,
      required: [true, "Shop name is required"],
      trim: true,
      default: DEFAULT_SETTINGS.name,
    },
    slogan: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.slogan,
    },
    tagline: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.tagline,
    },
    description: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.description,
    },
    whatsapp: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.whatsapp,
    },
    phone: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.phone,
    },
    phoneDisplay: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.phoneDisplay,
    },
    email: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.email,
    },
    gstin: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.gstin,
    },
    address: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.address,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = {
  Settings: mongoose.model("Settings", settingsSchema),
  DEFAULT_SETTINGS,
};
