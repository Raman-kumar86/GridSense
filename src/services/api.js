import axios from "axios";
import { mockUtilityData } from "../data/mockUtilityData";

const baseURL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_REACT_APP_API_URL ||
  process.env.REACT_APP_API_URL ||
  "/api";
const api = axios.create({ baseURL });

export const getPositions = async () => {
  try {
    return (await api.get("/positions")).data;
  } catch {
    const regions = Object.entries(mockUtilityData)
      .filter(([, r]) => typeof r.lat === "number" && typeof r.lon === "number")
      .map(([name, r], i) => ({
        id: i + 1,
        name,
        lat: r.lat,
        lon: r.lon,
        complaints: Math.floor(Math.random() * 12),
        health: 0.7 + Math.random() * 0.3,
      }));
    return regions;
  }
};

export const getTelemetry = async (id, params = {}) => {
  try {
    return (await api.get(`/positions/${id}/telemetry`, { params })).data;
  } catch {
    const now = Date.now();
    return Array.from({ length: 20 }, (_, i) => ({
      t: now - i * 60000,
      v: 220 + Math.random() * 5,
      c: 5 + Math.random() * 2,
      s: ["OK", "WARNING", "CRITICAL"][Math.floor(Math.random() * 3)],
    }));
  }
};

export const postFeedback = async (payload) => {
  try {
    return (await api.post("/feedback", payload)).data;
  } catch {
    return { ok: true };
  }
};

export const generateReport = async (range, format, email) => {
  try {
    return (await api.post("/reports/generate", { range, format, email })).data;
  } catch {
    return { jobId: `local-${Date.now()}`, status: "done", url: "" };
  }
};

export const getReportStatus = async (jobId) => {
  try {
    return (await api.get(`/reports/status/${jobId}`)).data;
  } catch (error) {
    console.error("Failed to check status", error);
    throw error;
  }
};

export const postMLAnalyze = async (payload) => {
  try {
    return (await api.post("/ml/analyze", payload)).data;
  } catch {
    return { ok: true, result: {} };
  }
};

export const listReports = async () => {
  try {
    return (await api.get("/reports/list")).data;
  } catch {
    return { files: [] };
  }
};

export default api;
