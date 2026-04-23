// ─────────────────────────────────────────────────────────────────
// src/pages/Dashboard.js — Main page after login
// Features: Add item, View all items, Search, Update, Delete, Logout
// ─────────────────────────────────────────────────────────────────

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

// ── Default shape of the "add item" form ──────────────────────────
const EMPTY_FORM = {
  itemName:    "",
  description: "",
  type:        "Lost",
  location:    "",
  date:        "",
  contactInfo: "",
};

function Dashboard() {
  // ── Get the logged-in user's info from localStorage ───────────
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const navigate = useNavigate();

  // ── Component state ───────────────────────────────────────────
  const [items,      setItems]      = useState([]);        // all items from API
  const [formData,   setFormData]   = useState(EMPTY_FORM); // new item form
  const [editItem,   setEditItem]   = useState(null);       // item being edited (or null)
  const [editData,   setEditData]   = useState({});         // edited fields
  const [searchTerm, setSearchTerm] = useState("");         // search box value
  const [loading,    setLoading]    = useState(false);
  const [formError,  setFormError]  = useState("");
  const [formSuccess,setFormSuccess]= useState("");
  const [fetchError, setFetchError] = useState("");

  // ── Fetch all items from the backend ──────────────────────────
  const fetchItems = useCallback(async () => {
    setFetchError("");
    try {
      const { data } = await api.get("/items");
      setItems(data.items);
    } catch (err) {
      setFetchError(err.response?.data?.message || "Failed to load items.");
    }
  }, []);

  // ── Load items when the dashboard first renders ───────────────
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // ── Logout — clear storage and go back to login ───────────────
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // ── Handle changes in the add-item form ───────────────────────
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFormError("");
  };

  // ── Submit the new item form ───────────────────────────────────
  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError("");
    setFormSuccess("");

    try {
      await api.post("/items", formData);
      setFormSuccess("Item reported successfully! ✅");
      setFormData(EMPTY_FORM);  // reset the form
      fetchItems();             // refresh the list
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add item.");
    } finally {
      setLoading(false);
    }
  };

  // ── Search — call the backend search endpoint ─────────────────
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchItems(); // empty search → show all items
      return;
    }
    setFetchError("");
    try {
      const { data } = await api.get(`/items/search?name=${encodeURIComponent(searchTerm)}`);
      setItems(data.items);
    } catch (err) {
      setFetchError(err.response?.data?.message || "Search failed.");
    }
  };

  // Allow pressing Enter in the search box to trigger search
  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  // ── Open the inline edit form for an item ─────────────────────
  const startEdit = (item) => {
    setEditItem(item._id);
    setEditData({
      itemName:    item.itemName,
      description: item.description,
      type:        item.type,
      location:    item.location,
      date:        item.date?.slice(0, 10), // format to YYYY-MM-DD for <input type="date">
      contactInfo: item.contactInfo,
    });
  };

  // ── Submit the edit form ───────────────────────────────────────
  const handleUpdate = async (id) => {
    try {
      await api.put(`/items/${id}`, editData);
      setEditItem(null); // close the edit form
      fetchItems();      // refresh the list
    } catch (err) {
      alert(err.response?.data?.message || "Update failed.");
    }
  };

  // ── Delete an item after confirmation ─────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await api.delete(`/items/${id}`);
      fetchItems(); // refresh the list
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  // ── Helpers ───────────────────────────────────────────────────
  // Format a date string into a readable date
  const formatDate = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  // Check if the current user owns the item (so we show edit/delete buttons)
  const isOwner = (item) => item.createdBy?._id === user._id;

  // ─────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-wrapper">

      {/* ── Navigation Bar ───────────────────────────────────── */}
      <nav className="navbar">
        <h1>🎒 Lost & Found — Campus Portal</h1>
        <div className="nav-right">
          <span>👋 {user.name}</span>
          <button className="btn btn-outline btn-sm" onClick={handleLogout}
            style={{ color: "#fff", borderColor: "#fff" }}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">

        {/* ── ADD ITEM FORM ──────────────────────────────────── */}
        <div className="card">
          <h3>📝 Report a Lost / Found Item</h3>

          {formError   && <div className="alert alert-error">{formError}</div>}
          {formSuccess  && <div className="alert alert-success">{formSuccess}</div>}

          <form onSubmit={handleAddItem}>
            <div className="form-grid">
              {/* Item Name */}
              <div className="form-group">
                <label>Item Name *</label>
                <input name="itemName" placeholder="e.g. Blue Backpack"
                  value={formData.itemName} onChange={handleChange} required />
              </div>

              {/* Type — Lost or Found */}
              <div className="form-group">
                <label>Type *</label>
                <select name="type" value={formData.type} onChange={handleChange} required>
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>

              {/* Location */}
              <div className="form-group">
                <label>Location *</label>
                <input name="location" placeholder="e.g. Library, Block B"
                  value={formData.location} onChange={handleChange} required />
              </div>

              {/* Date */}
              <div className="form-group">
                <label>Date *</label>
                <input name="date" type="date"
                  value={formData.date} onChange={handleChange} required />
              </div>

              {/* Contact Info */}
              <div className="form-group">
                <label>Contact Info *</label>
                <input name="contactInfo" placeholder="Phone or email"
                  value={formData.contactInfo} onChange={handleChange} required />
              </div>
            </div>

            {/* Description — full width */}
            <div className="form-group">
              <label>Description *</label>
              <textarea name="description" placeholder="Describe the item in detail…"
                value={formData.description} onChange={handleChange} required />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Submitting…" : "Submit Report"}
            </button>
          </form>
        </div>

        {/* ── SEARCH BAR ─────────────────────────────────────── */}
        <div className="card" style={{ marginBottom: ".5rem" }}>
          <h3>🔍 Search Items</h3>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search by item name or description…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <button className="btn btn-primary" onClick={handleSearch}>Search</button>
            <button className="btn btn-outline" onClick={() => { setSearchTerm(""); fetchItems(); }}>
              Clear
            </button>
          </div>
        </div>

        {/* ── ITEMS LIST ─────────────────────────────────────── */}
        <div className="card">
          <h3>📋 All Reported Items ({items.length})</h3>

          {fetchError && <div className="alert alert-error">{fetchError}</div>}

          {items.length === 0 ? (
            <div className="empty-state">No items found. Be the first to report one!</div>
          ) : (
            <div className="items-grid">
              {items.map((item) => (
                <div key={item._id} className={`item-card ${item.type.toLowerCase()}`}>

                  {/* Badge */}
                  <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>

                  <h4>{item.itemName}</h4>
                  <p>📍 {item.location}</p>
                  <p>📅 {formatDate(item.date)}</p>
                  <p>📞 {item.contactInfo}</p>
                  <p style={{ marginTop: ".4rem" }}>{item.description}</p>
                  <p style={{ fontSize: ".78rem", color: "var(--muted)", marginTop: ".4rem" }}>
                    Reported by: {item.createdBy?.name || "Unknown"}
                  </p>

                  {/* ── Inline Edit Form (shown only when this item is being edited) */}
                  {editItem === item._id && (
                    <div className="edit-form">
                      <hr style={{ margin: ".75rem 0", borderColor: "var(--border)" }} />
                      <strong style={{ fontSize: ".85rem", color: "var(--primary)" }}>Edit Item</strong>

                      {["itemName", "description", "location", "contactInfo"].map((field) => (
                        <div className="form-group" key={field}>
                          <label style={{ textTransform: "capitalize" }}>
                            {field.replace(/([A-Z])/g, " $1")}
                          </label>
                          {field === "description" ? (
                            <textarea name={field} value={editData[field]}
                              onChange={(e) => setEditData((p) => ({ ...p, [field]: e.target.value }))} />
                          ) : (
                            <input name={field} value={editData[field]}
                              onChange={(e) => setEditData((p) => ({ ...p, [field]: e.target.value }))} />
                          )}
                        </div>
                      ))}

                      <div className="form-group">
                        <label>Type</label>
                        <select value={editData.type}
                          onChange={(e) => setEditData((p) => ({ ...p, type: e.target.value }))}>
                          <option value="Lost">Lost</option>
                          <option value="Found">Found</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Date</label>
                        <input type="date" value={editData.date}
                          onChange={(e) => setEditData((p) => ({ ...p, date: e.target.value }))} />
                      </div>

                      <div className="item-actions">
                        <button className="btn btn-success btn-sm" onClick={() => handleUpdate(item._id)}>
                          Save
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => setEditItem(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── Action buttons (only visible to the item's owner) */}
                  {isOwner(item) && editItem !== item._id && (
                    <div className="item-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(item)}>
                        ✏️ Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
