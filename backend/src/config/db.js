const mongoose = require("mongoose");

const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/amardeep_dupatta";

const CONNECTION_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

function getMongoUri() {
  return process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
}

function getDbConnectionState() {
  const code = mongoose.connection.readyState;
  return {
    code,
    state: CONNECTION_STATES[code] || "unknown",
  };
}

async function connectDB() {
  const uri = getMongoUri();
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = {
  DEFAULT_MONGODB_URI,
  getMongoUri,
  getDbConnectionState,
  connectDB,
};
