// ─────────────────────────────────────────────────────────────────
// middleware/authMiddleware.js — Protects routes that require login
// ─────────────────────────────────────────────────────────────────

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect
 * Express middleware that checks for a valid JWT in the
 * Authorization header. If valid, attaches the user object to
 * req.user so downstream route handlers can use it.
 *
 * Expected header format:
 *   Authorization: Bearer <token>
 */
const protect = async (req, res, next) => {
  let token;

  // ── Step 1: Check that the Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // ── Step 2: Extract the token (everything after "Bearer ")
      token = req.headers.authorization.split(" ")[1];

      // ── Step 3: Verify the token using our secret key
      // If the token is expired or tampered with, jwt.verify throws an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // ── Step 4: Find the user that the token belongs to
      // We exclude the password field from the result for security
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      // ── Step 5: Token is valid — continue to the next middleware/route
      next();
    } catch (error) {
      // Token is invalid or expired
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // If no token was provided at all
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

module.exports = { protect };
