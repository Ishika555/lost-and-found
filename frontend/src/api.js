// ─────────────────────────────────────────────────────────────────
// src/api.js — Centralised Axios instance
// Automatically attaches the JWT from localStorage to every request
// ─────────────────────────────────────────────────────────────────

import axios from "axios";

// ── Base URL ──────────────────────────────────────────────────────
// In development the CRA proxy (package.json "proxy") forwards /api
// calls to http://localhost:5000, so we just set the base to /api.
// In production (Render), set REACT_APP_API_URL to your backend URL.
const BASE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ── Request Interceptor ───────────────────────────────────────────
// Before every request, read the token from localStorage and attach
// it in the Authorization header so protected routes accept us.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ──────────────────────────────────────────
// If the server returns 401 (token expired / invalid), clear the
// stored token and redirect the user to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login"; // force redirect to login
    }
    return Promise.reject(error);
  }
);

export default api;
