const mongoose = require("mongoose");
require("dotenv").config();

const sanitizeMongoUrl = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  let url = raw.trim();

  // Strip accidental outer quotes if entered in Render UI: "..." or '...'
  if (
    (url.startsWith('"') && url.endsWith('"')) ||
    (url.startsWith("'") && url.endsWith("'"))
  ) {
    url = url.slice(1, -1).trim();
  }

  // If user pasted "MongoDB_URL=mongodb+srv://...", extract the actual URL
  if (url.includes("=")) {
    const afterEqual = url.substring(url.indexOf("=") + 1).trim();
    if (
      afterEqual.startsWith("mongodb://") ||
      afterEqual.startsWith("mongodb+srv://")
    ) {
      url = afterEqual;
    }
  }

  return url;
};

const connectDB = async () => {
  try {
    const rawUrl =
      process.env.MongoDB_URL ||
      process.env.MONGODB_URL ||
      process.env.MONGO_URI ||
      process.env.DATABASE_URL;

    const url = sanitizeMongoUrl(rawUrl);

    if (!url) {
      console.error(
        "MongoDB connection error: No MongoDB connection string found in environment variables."
      );
      return;
    }

    if (!url.startsWith("mongodb://") && !url.startsWith("mongodb+srv://")) {
      console.error(
        `MongoDB connection error: Invalid scheme. Connection string must start with 'mongodb://' or 'mongodb+srv://'. Found: '${url.substring(0, 15)}...'`
      );
      return;
    }

    if (mongoose.connection.readyState >= 1) {
      return;
    }

    await mongoose.connect(url, { dbName: "mainDb" });
    console.log("Connected to MongoDB successfully");
  } catch (error) {
    console.error("Error while connecting to MongoDB:", error.message || error);
  }
};

module.exports = connectDB;