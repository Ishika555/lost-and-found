// ─────────────────────────────────────────────────────────────────
// src/App.js — Root component, sets up client-side routing
// ─────────────────────────────────────────────────────────────────

import React          from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register  from "./pages/Register";
import Login     from "./pages/Login";
import Dashboard from "./pages/Dashboard";

// ── PrivateRoute ──────────────────────────────────────────────────
// Wraps a component so that only logged-in users can see it.
// If there's no token in localStorage, redirect to /login instead.
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route → redirect to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public routes — accessible without logging in */}
        <Route path="/register" element={<Register />} />
        <Route path="/login"    element={<Login />} />

        {/* Protected route — only accessible after login */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* Catch-all — redirect unknown URLs to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
