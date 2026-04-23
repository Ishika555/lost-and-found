// ─────────────────────────────────────────────────────────────────
// models/User.js — Mongoose schema & model for a registered student
// ─────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

// ── 1. Define the shape of a User document in MongoDB ────────────
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // removes leading/trailing whitespace
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,    // no two users can share the same email
      lowercase: true, // always store emails in lower-case
      trim: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

// ── 2. Pre-save hook — hash the password before saving ───────────
// This runs automatically every time a User document is saved.
// We only re-hash when the password field has actually changed.
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next(); // skip hashing if password hasn't changed
  }

  // Generate a salt (random bytes) and hash the password with it
  const salt = await bcrypt.genSalt(10); // 10 rounds is a good balance
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

// ── 3. Instance method — compare a plain-text password with the hash
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ── 4. Export the model so other files can use it ────────────────
module.exports = mongoose.model("User", UserSchema);
