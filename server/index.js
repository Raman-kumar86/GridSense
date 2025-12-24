import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";
// import Redis from "ioredis"; // Temporarily disabled if causing issues, or keep it. Keeping it.
import Redis from "ioredis";
import path from "path";
import fs from "fs";
import apiRouter from "./routes/api.js";
import mongoose from "mongoose";

const PORT = process.env.PORT || 5000;
const REDIS_URL =
  process.env.REDIS_URL ||
  process.env.REDIS_TLS_URL ||
  "redis://localhost:6379";
const REPORTS_DIR =
  process.env.REPORTS_DIR || path.join(process.cwd(), "reports");
const MONGODB_URI = process.env.MONGODB_URI;

// --- 1. Initialize App & Middleware (Critical Order) ---
const app = express();

// Enable CORS first
app.use(cors());

// Enable JSON parsing immediately
app.use(express.json({ limit: "10mb" }));

// Serve static files
app.use("/report-files", express.static(REPORTS_DIR));

// --- 2. Database Connection ---
if (MONGODB_URI) {
  mongoose
    .connect(MONGODB_URI)
    .then(() => console.log("✅ Connected to GridSenseDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));
} else {
  console.warn("⚠️ MONGODB_URI not found in environment variables");
}

if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });

// --- 3. Server & Socket.io Setup ---
const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: "*" } });
const telemetryNamespace = io.of("/telemetry");

// --- 4. Redis & Queue (Preserved) ---
// --- 4. Redis & Queue (Preserved) ---
let connection;
if (process.env.USE_REDIS === "true") {
  try {
    connection = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null,
      retryStrategy: (times) => {
        if (times > 3) return null;
        return Math.min(times * 50, 2000);
      },
    });
    connection.on("error", (err) => {
      console.warn("Redis connection error (handled):", err.message);
    });
  } catch (e) {
    connection = null;
  }
} else {
  console.log(
    "ℹ️ Redis disabled (USE_REDIS not set). Using in-memory job processing."
  );
}

let reportQueue;
if (connection) {
  import("bullmq")
    .then(({ Queue, QueueEvents }) => {
      console.log("BullMQ initialized");
      reportQueue = new Queue("reports", { connection });
      app.locals.reportQueue = reportQueue;
    })
    .catch((e) => console.log("BullMQ error", e));
}

app.locals.io = io;
app.locals.telemetryNamespace = telemetryNamespace;
app.locals.REPORTS_DIR = REPORTS_DIR;

// --- 5. Routes ---
// Log all requests for debugging
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

// --- Ticket System Schema & Routes ---
const ticketSchema = new mongoose.Schema({
  assetId: String,
  issueType: String, // 'Sparking', 'Outage', 'Physical Damage'
  description: String, // New field for user complaints
  status: { type: String, default: "Pending" }, // 'Pending', 'Resolved'
  location: {
    lat: Number,
    lng: Number,
  },
  timestamp: { type: Date, default: Date.now },
});
const Ticket = mongoose.model("Ticket", ticketSchema);

// POST /api/tickets - Create new ticket
app.post("/api/tickets", async (req, res) => {
  try {
    const { assetId, issueType, description, location } = req.body;
    const ticket = new Ticket({ assetId, issueType, description, location });
    await ticket.save();
    console.log("📝 New Ticket Created:", ticket._id);
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tickets - Fetch all tickets
app.get("/api/tickets", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ timestamp: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/tickets/:id - Resolve ticket
app.patch("/api/tickets/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    console.log(`✅ Ticket ${req.params.id} Resolved`);
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tickets/:id - Delete ticket
app.delete("/api/tickets/:id", async (req, res) => {
  try {
    await Ticket.findByIdAndDelete(req.params.id);
    console.log(`🗑️ Ticket ${req.params.id} Deleted`);
    res.json({ message: "Ticket deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use("/api", apiRouter);

// --- 6. Telemetry Mock (Preserved) ---
const positions = [
  { id: "P-001", name: "Transformer-1", lat: 28.6139, lon: 77.209 },
  { id: "P-002", name: "Feeder-2", lat: 19.076, lon: 72.8777 },
  { id: "P-003", name: "Substation-3", lat: 13.0827, lon: 80.2707 },
];

setInterval(() => {
  const p = positions[Math.floor(Math.random() * positions.length)];
  const payload = {
    positionId: p.id,
    timestamp: Date.now(),
    voltage: 200 + Math.random() * 40,
    current: 8 + Math.random() * 4,
    status: Math.random() < 0.1 ? "CRITICAL" : "OK",
    lat: p.lat,
    lon: p.lon,
  };
  telemetryNamespace.emit("telemetry", payload);
}, 3000);

// --- 7. Start Server ---
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
