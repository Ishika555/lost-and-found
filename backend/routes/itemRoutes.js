// ─────────────────────────────────────────────────────────────────
// routes/itemRoutes.js — CRUD operations for Lost & Found items
// All routes below are protected (require a valid JWT)
// ─────────────────────────────────────────────────────────────────

const express = require("express");
const Item    = require("../models/Item");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Apply the `protect` middleware to every route in this file.
// Any request without a valid token will be rejected before
// reaching any of the handlers below.
router.use(protect);

// ────────────────────────────────────────────────────────────────
// GET /api/items/search?name=xyz
// Search items by name or description (must come before /:id route)
// ────────────────────────────────────────────────────────────────
router.get("/search", async (req, res) => {
  const { name } = req.query; // grab ?name=xyz from the URL

  try {
    if (!name) {
      return res.status(400).json({ message: "Please provide a search query (name)" });
    }

    // Use a case-insensitive regex to match partial names/descriptions
    const items = await Item.find({
      $or: [
        { itemName:    { $regex: name, $options: "i" } },
        { description: { $regex: name, $options: "i" } },
      ],
    }).populate("createdBy", "name email"); // attach owner's name & email

    res.json({ count: items.length, items });
  } catch (error) {
    console.error("Search error:", error.message);
    res.status(500).json({ message: "Server error during search" });
  }
});

// ────────────────────────────────────────────────────────────────
// POST /api/items
// Report a new lost or found item
// Body: { itemName, description, type, location, date, contactInfo }
// ────────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  const { itemName, description, type, location, date, contactInfo } = req.body;

  try {
    // ── Validate all required fields ─────────────────────────────
    if (!itemName || !description || !type || !location || !date || !contactInfo) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // ── Create the item and link it to the logged-in user ────────
    const item = await Item.create({
      itemName,
      description,
      type,
      location,
      date,
      contactInfo,
      createdBy: req.user._id, // set from the JWT via protect middleware
    });

    res.status(201).json({ message: "Item reported successfully", item });
  } catch (error) {
    console.error("Create item error:", error.message);
    res.status(500).json({ message: "Server error while creating item" });
  }
});

// ────────────────────────────────────────────────────────────────
// GET /api/items
// Retrieve all reported items (newest first)
// ────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    // Sort by creation date (most recent at the top)
    // populate() replaces the ObjectId with the actual user's name & email
    const items = await Item.find()
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    res.json({ count: items.length, items });
  } catch (error) {
    console.error("Get items error:", error.message);
    res.status(500).json({ message: "Server error while fetching items" });
  }
});

// ────────────────────────────────────────────────────────────────
// GET /api/items/:id
// Retrieve a single item by its MongoDB ObjectId
// ────────────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("createdBy", "name email");

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(item);
  } catch (error) {
    console.error("Get item by ID error:", error.message);
    // Mongoose throws a CastError if the ID format is invalid
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid item ID format" });
    }
    res.status(500).json({ message: "Server error while fetching item" });
  }
});

// ────────────────────────────────────────────────────────────────
// PUT /api/items/:id
// Update an item — only the owner can do this
// ────────────────────────────────────────────────────────────────
router.put("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // ── Authorization check: only the creator can update ─────────
    if (item.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this item" });
    }

    // ── Apply the updates from the request body ───────────────────
    const { itemName, description, type, location, date, contactInfo } = req.body;

    item.itemName    = itemName    ?? item.itemName;
    item.description = description ?? item.description;
    item.type        = type        ?? item.type;
    item.location    = location    ?? item.location;
    item.date        = date        ?? item.date;
    item.contactInfo = contactInfo ?? item.contactInfo;

    const updatedItem = await item.save();

    res.json({ message: "Item updated successfully", item: updatedItem });
  } catch (error) {
    console.error("Update item error:", error.message);
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid item ID format" });
    }
    res.status(500).json({ message: "Server error while updating item" });
  }
});

// ────────────────────────────────────────────────────────────────
// DELETE /api/items/:id
// Delete an item — only the owner can do this
// ────────────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // ── Authorization check: only the creator can delete ─────────
    if (item.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this item" });
    }

    await item.deleteOne();

    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error("Delete item error:", error.message);
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid item ID format" });
    }
    res.status(500).json({ message: "Server error while deleting item" });
  }
});

module.exports = router;
