const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    const url =
      process.env.MongoDB_URL ||
      process.env.MONGODB_URL ||
      process.env.MONGO_URI ||
      process.env.DATABASE_URL;

    if (!url) {
      console.error(
        "MongoDB connection error: No MongoDB connection string found in environment variables (MongoDB_URL / MONGODB_URL / MONGO_URI)"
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
    throw error;
  }
};

module.exports = connectDB;