import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import Database from "@tauri-apps/plugin-sql";

// Initialize database and run migrations
Database.load("sqlite:puntomx.db").then(() => {
  console.log("Database loaded and migrated.");
}).catch((err) => {
  console.error("Failed to load database:", err);
});

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
