// ─────────────────────────────────────────────────────────────────
// src/pages/Register.js — Student registration page
// ─────────────────────────────────────────────────────────────────

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

function Register() {
  // ── Local state for form fields, loading indicator, and error/success messages
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");

  const navigate = useNavigate();

  // ── Update formData whenever any input changes ────────────────
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(""); // clear error when user starts typing
  };

  // ── Submit handler ────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault(); // prevent the default browser form submission

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Call POST /api/auth/register with the form data
      const { data } = await api.post("/auth/register", formData);

      // Save the JWT and basic user info to localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify(data.user));

      setSuccess("Account created! Redirecting to dashboard…");

      // Wait a moment then take the user to the dashboard
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      // Display the error message from the API, or a generic fallback
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* ── Header ─────────────────────────────────────────── */}
        <h2>🎒 Lost & Found</h2>
        <p className="subtitle">Create a new student account</p>

        {/* ── Feedback messages ──────────────────────────────── */}
        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* ── Registration Form ──────────────────────────────── */}
        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="e.g. Rahul Sharma"
              value={formData.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="e.g. rahul@college.edu"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
              minLength={6}
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? "Creating account…" : "Register"}
          </button>
        </form>

        {/* ── Link to login ──────────────────────────────────── */}
        <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: ".9rem", color: "var(--muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
