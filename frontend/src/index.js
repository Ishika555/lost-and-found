// src/index.js — React application bootstrap
import React    from "react";
import ReactDOM from "react-dom/client";
import App      from "./App";
import "./styles/global.css";

// Mount the React app inside the <div id="root"> in public/index.html
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
