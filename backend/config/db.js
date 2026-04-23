// ─────────────────────────────────────────────────────────────────
// config/db.js — Connects to MongoDB using Mongoose
// ─────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

/**
 * connectDB
 * Reads MONGO_URI from environment variables and opens a
 * Mongoose connection. Called once when the server starts.
 */
const connectDB = async () => {
  try {
    // Attempt to connect to the database
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If the connection fails, log the error and exit
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit the Node process with failure code
  }
};

module.exports = connectDB;
