// ─────────────────────────────────────────────────────────────────
// models/Item.js — Mongoose schema & model for a Lost / Found item
// ─────────────────────────────────────────────────────────────────

const mongoose = require("mongoose");

// ── 1. Define the shape of an Item document in MongoDB ───────────
const ItemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    // Only two valid values: "Lost" or "Found"
    type: {
      type: String,
      enum: {
        values: ["Lost", "Found"],
        message: 'Type must be either "Lost" or "Found"',
      },
      required: [true, "Item type is required"],
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, "Date is required"],
    },

    contactInfo: {
      type: String,
      required: [true, "Contact information is required"],
      trim: true,
    },

    // Reference to the User who created this item report
    // This lets us know "who owns" the item so only they can edit/delete
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",    // links to the User collection
      required: true,
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

// ── 2. Add a text index for search functionality ──────────────────
// This lets MongoDB perform fast full-text search on these fields
ItemSchema.index({ itemName: "text", description: "text" });

// ── 3. Export the model ───────────────────────────────────────────
module.exports = mongoose.model("Item", ItemSchema);
