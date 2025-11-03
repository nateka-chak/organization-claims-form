import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

import claimsRoutes from "./routes/claims";
import conflictFormRoutes from "./routes/conflictFormRoutes";
import { errorHandler } from "./middleware/errorHandler";
import boardIssuesRouter from "./routes/boardIssues";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 6688;

// ============================
// Ensure uploads directory exists
// ============================
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ============================
// Middlewares
// ============================
app.use(
  helmet({
    contentSecurityPolicy: false, // disable CSP so React can load JS/CSS
  })
);

app.use(
  cors({
    origin: [
      "http://localhost:7777", // dev
      `http://197.232.14.151:${PORT}`, // LAN
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Limit requests
app.use(rateLimit({ windowMs: 1 * 60 * 1000, max: 120 }));

// ============================
// API routes
// ============================
app.get("/", (_req, res) =>
  res.json({ ok: true, service: "chak-claims-form" })
);

app.use("/api/claims", claimsRoutes);
app.use("/api/conflictform", conflictFormRoutes);
app.use("/api/board-issues", boardIssuesRouter);

// ✅ Serve uploaded files (receipts, etc.)
app.use("/uploads", express.static(uploadDir));

// ============================
// Error handler
// ============================
app.use(errorHandler);

// ============================
// Serve frontend build (React)
// ============================
// Assuming you copy the React build output into "server/client"
const frontendPath = path.join(__dirname, "../client"); 

app.use("/chak-claims-form", express.static(frontendPath));

// Catch-all for React Router
app.get(/^\/chak-claims-form(\/.*)?$/, (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// ============================
// Start server
// ============================
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
});
