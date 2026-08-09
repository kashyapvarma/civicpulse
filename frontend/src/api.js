import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const api = axios.create({ baseURL: API_BASE });

export function getClientId() {
  let id = localStorage.getItem("civicpulse_client_id");
  if (!id) {
    id = "u_" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem("civicpulse_client_id", id);
  }
  return id;
}

export function getReporterName() {
  return localStorage.getItem("civicpulse_name") || "";
}

export function setReporterName(name) {
  localStorage.setItem("civicpulse_name", name);
}

export const CATEGORIES = [
  { id: "road", label: "Roads & Potholes", icon: "🕳️" },
  { id: "streetlight", label: "Streetlight / Electrical", icon: "💡" },
  { id: "garbage", label: "Garbage & Sanitation", icon: "🗑️" },
  { id: "water", label: "Water Leakage", icon: "🚰" },
  { id: "drainage", label: "Drainage / Flooding", icon: "🌧️" },
  { id: "traffic", label: "Traffic / Signage", icon: "🚦" },
  { id: "trees", label: "Fallen Trees / Greenery", icon: "🌳" },
  { id: "animals", label: "Stray Animal Concern", icon: "🐕" },
  { id: "electrical", label: "Public Electrical Infra", icon: "⚡" },
  { id: "infrastructure", label: "Public Infrastructure", icon: "🏗️" },
  { id: "other", label: "Other Civic Issue", icon: "📋" },
];

export function categoryIcon(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId)?.icon || "📋";
}
