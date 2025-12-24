import express from "express";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import User from "../models/User.js";

const router = express.Router();

const positionsMock = [
  {
    id: "P-001",
    name: "Transformer-1",
    lat: 28.6139,
    lon: 77.209,
    health: 0.92,
    complaints: 1,
  },
  {
    id: "P-002",
    name: "Feeder-2",
    lat: 19.076,
    lon: 72.8777,
    health: 0.78,
    complaints: 2,
  },
  {
    id: "P-003",
    name: "Substation-3",
    lat: 13.0827,
    lon: 80.2707,
    health: 0.65,
    complaints: 3,
  },
];

// GET /api/positions
router.get("/positions", (req, res) => {
  res.json(positionsMock);
});

// GET /api/positions/:id/telemetry
router.get("/positions/:id/telemetry", (req, res) => {
  const { id } = req.params;
  const { from, to, agg } = req.query;
  const now = Date.now();
  const start = from ? Number(from) : now - 24 * 60 * 60 * 1000;
  const end = to ? Number(to) : now;
  const points = Array.from({ length: 200 }).map((_, i) => ({
    positionId: id,
    timestamp: start + ((end - start) * i) / 200,
    voltage: 200 + Math.random() * 40,
    current: 8 + Math.random() * 4,
    status:
      Math.random() < 0.05
        ? "CRITICAL"
        : Math.random() < 0.2
        ? "WARNING"
        : "OK",
  }));
  res.json({ points, agg: agg || "none" });
});

// POST /api/feedback
router.post("/feedback", (req, res) => {
  const { positionId, message } = req.body || {};
  const pos = positionsMock.find((p) => p.id === positionId);
  if (pos) pos.complaints = (pos.complaints || 0) + 1;
  const summary = { positionId, message, complaints: pos?.complaints || 0 };
  req.app.locals.io.emit("position:update", summary);
  res.json({ ok: true, summary });
});

// Reports
const inMemoryJobs = new Map();

router.post("/reports/generate", async (req, res) => {
  const { range = {}, format = "pdf", email } = req.body || {};
  const jobId = uuidv4();
  const queue = req.app.locals.reportQueue;
  if (queue) {
    await queue.add("generate", { range, format, email, jobId }, { jobId });
  } else {
    // Fallback: generate immediately (async to avoid blocking response)
    inMemoryJobs.set(jobId, { status: "processing" });

    // Fire and forget logic
    (async () => {
      try {
        const reportModule = await import("../jobs/reportProcessor.js");
        const filePath = await reportModule.generateReportImmediate({
          range,
          format,
          REPORTS_DIR: req.app.locals.REPORTS_DIR,
        });
        inMemoryJobs.set(jobId, {
          status: "done",
          url: `/report-files/${path.basename(filePath)}`,
        });

        // Send email if provided
        if (email) {
          reportModule
            .sendEmailWithAttachment(email, filePath)
            .catch(console.error);
        }
      } catch (err) {
        console.error("Report generation error details:");
        console.error("Error name:", err.name);
        console.error("Error message:", err.message);
        console.error("Error stack:", err.stack);
        inMemoryJobs.set(jobId, {
          status: "error",
          error: err.message || String(err),
        });
      }
    })();
  }
  res.json({ jobId });
});

router.get("/reports/status/:jobId", (req, res) => {
  const { jobId } = req.params;
  if (inMemoryJobs.has(jobId)) {
    res.json(inMemoryJobs.get(jobId));
    return;
  }
  res.json({ status: "queued" });
});

// Schedule recurring reports (dev: simulate immediate run)
router.post("/reports/schedule", async (req, res) => {
  const { cron = "0 8 * * *", format = "pdf", email } = req.body || {};
  // In dev, just acknowledge; production would add a repeatable BullMQ job
  res.json({ scheduled: true, cron, format, email });
});

// List available reports
router.get("/reports/list", (req, res) => {
  const dir = req.app.locals.REPORTS_DIR;
  try {
    const names = fs.readdirSync(dir);
    const files = names.map((name) => {
      const stat = fs.statSync(path.join(dir, name));
      return { name, size: stat.size, mtime: stat.mtimeMs };
    });
    res.json({ files });
  } catch (e) {
    res.json({ files: [] });
  }
});

// DELETE /api/reports/:filename - Delete specific report
router.delete("/reports/:filename", (req, res) => {
  const dir = req.app.locals.REPORTS_DIR;
  const { filename } = req.params;
  // Basic path traversal protection
  if (filename.includes("..") || filename.includes("/")) {
    return res.status(400).json({ error: "Invalid filename" });
  }

  const filePath = path.join(dir, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.json({ success: true, message: "File deleted" });
  } else {
    res.status(404).json({ error: "File not found" });
  }
});

// DELETE /api/reports - Delete ALL reports
router.delete("/reports", (req, res) => {
  const dir = req.app.locals.REPORTS_DIR;
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      fs.unlinkSync(path.join(dir, file));
    }
    res.json({ success: true, message: "All reports deleted" });
  } catch (e) {
    res.status(500).json({ error: "Failed to delete reports" });
  }
});

// ML Analyze (mock)
router.post("/ml/analyze", async (req, res) => {
  const telemetry = req.body?.points || [];
  const anomalies = telemetry
    .filter((p) => p.voltage < 210 || p.status === "CRITICAL")
    .slice(0, 5);
  const insights = anomalies.map((a) => ({
    title: `Voltage anomaly at ${new Date(a.timestamp).toLocaleTimeString()}`,
    explanation: "Sudden sag likely due to transformer overload",
    confidence: 0.8 + Math.random() * 0.15,
    explainers: [
      "High load variance (~22%) preceding the event",
      "Ambient temp correlate negative with voltage (proxy)",
      "Feeder impedance spikes (sensor noise)",
    ],
  }));
  res.json({
    insights,
    anomalies,
    confidence: 0.87,
    explainers: insights[0]?.explainers || [],
  });
});

// User Sync (Imported at top now)

import { sendWelcomeEmail, sendLoginAlert } from "../utils/emailService.js";

// ... existing code ...

// User Sync Route
router.post("/sync-user", async (req, res) => {
  console.log("🔥 BACKEND RECEIVED:", req.body);
  const { uid, email, name } = req.body;

  if (!uid) return res.status(400).send("UID Missing");

  try {
    // 1. Check if user exists to determine email type
    const existingUser = await User.findOne({ firebaseUid: uid });

    // 2. Sync User (Upsert)
    const user = await User.findOneAndUpdate(
      { firebaseUid: uid },
      { firebaseUid: uid, email, name },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // 3. Send Notifications (Async - don't block response)
    if (!existingUser) {
      console.log("✨ New User Detected! Sending Welcome Email...");
      sendWelcomeEmail(email, name);
    } else {
      console.log("👋 Existing User Login. Sending Alert...");
      sendLoginAlert(email, name);
    }

    console.log("✅ Sync Success:", user._id);
    res.json({ success: true, user: user.toObject() });
  } catch (error) {
    if (res.headersSent) {
      console.error("❌ Error after response sent:", error.message);
      return;
    }
    console.error("❌ CRASH/ERROR in /sync-user:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// --- Stripe Payment Integration ---
import Stripe from "stripe";
let stripe;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-12-18.acacia",
  });
} else {
  console.warn("⚠️ STRIPE_SECRET_KEY missing. Payment features disabled.");
}

router.post("/create-checkout-session", async (req, res) => {
  const { userId } = req.body;
  if (!stripe) return res.status(503).json({ error: "Payment system unavailable" });
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "GridSense Premium Plan",
              description: "Unlock Anomaly Detection & AI Forecasting",
            },
            unit_amount: 49900, // ₹499.00
          },
          quantity: 1,
        },
      ],
      mode: "payment", // or 'subscription' if using recurring
      success_url: `http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}&userId=${userId}`,
      cancel_url: `http://localhost:5173/`,
      metadata: {
        userId: userId,
      },
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post("/verify-payment", async (req, res) => {
  const { sessionId } = req.body;
  if (!stripe) return res.status(503).json({ error: "Payment system unavailable" });
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      // Payment successful, upgrade user
      const userId = session.metadata.userId; // Secure way to track user

      // Update DB
      // We need to find by _id or firebaseUid depending on what 'userId' is passed.
      // Assuming frontend passes firebaseUid for consistency with existing Auth.
      // But let's check what 'userId' usually implies in this codebase.
      // In sync-user it uses firebaseUid.

      await User.findOneAndUpdate({ firebaseUid: userId }, { isPremium: true });

      res.json({ success: true, isPremium: true });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    console.error("Verify Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/user/:uid - Fetch user profile without side effects
router.get("/user/:uid", async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.params.uid });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
