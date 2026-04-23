// ─────────────────────────────────────────────────────────────────
// routes/authRoutes.js — Handles user registration and login
// ─────────────────────────────────────────────────────────────────

const express = require("express");
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");

const router = express.Router();

// ── Helper: generate a signed JWT for a given user ID ────────────
// The token expires in 7 days so users don't have to log in too often
const generateToken = (id) => {
  return jwt.sign(
    { id },                        // payload — we embed the user's MongoDB _id
    process.env.JWT_SECRET,        // secret key from .env
    { expiresIn: "7d" }            // token expiry
  );
};

// ────────────────────────────────────────────────────────────────
// POST /api/auth/register
// Creates a new student account
// Body: { name, email, password }
// ────────────────────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // ── Validate that all fields are provided ────────────────────
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // ── Check if a user with this email already exists ───────────
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // ── Create and save the new user ─────────────────────────────
    // Password hashing happens automatically in the User model's pre-save hook
    const user = await User.create({ name, email, password });

    // ── Return the new user info and a JWT token ─────────────────
    res.status(201).json({
      message: "Account created successfully",
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    // Catch any Mongoose validation errors or unexpected problems
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error during registration" });
  }
});

// ────────────────────────────────────────────────────────────────
// POST /api/auth/login
// Authenticates a student and returns a JWT
// Body: { email, password }
// ────────────────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // ── Validate that both fields are provided ───────────────────
    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    // ── Look up the user by email ────────────────────────────────
    const user = await User.findOne({ email });

    // ── If user doesn't exist or password is wrong, return 401 ───
    // We check both in one condition to avoid leaking info about
    // which part was wrong (security best practice)
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // ── Credentials are correct — return user info + JWT ─────────
    res.json({
      message: "Login successful",
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login" });
  }
});

module.exports = router;
