// ─────────────────────────────────────────────────────────────────
// server.js — Entry point for the Lost & Found backend API
// ─────────────────────────────────────────────────────────────────

// ── Load environment variables from .env before anything else ────
require("dotenv").config();

const express    = require("express");
const cors       = require("cors");
const connectDB  = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");

// ── 1. Connect to MongoDB ─────────────────────────────────────────
connectDB();

// ── 2. Initialise Express app ─────────────────────────────────────
const app = express();

// ── 3. Global Middleware ──────────────────────────────────────────

// Allow the React frontend (running on a different port) to call our API
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*", // in production set CLIENT_URL to your Render frontend URL
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// ── 4. API Routes ─────────────────────────────────────────────────

// Health check — useful for Render's health-check pings
app.get("/", (req, res) => {
  res.json({ message: "Lost & Found API is running 🚀" });
});

// Authentication routes: /api/auth/register, /api/auth/login
app.use("/api/auth", authRoutes);

// Item routes: /api/items (CRUD + search)
app.use("/api/items", itemRoutes);

// ── 5. 404 Handler — catches unknown routes ───────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── 6. Global Error Handler ───────────────────────────────────────
// If any middleware calls next(error), it lands here
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

// ── 7. Start the Server ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`   http://localhost:${PORT}`);
});
