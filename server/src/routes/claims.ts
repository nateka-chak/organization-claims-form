import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { sendNotification } from "../lib/mailer";
import pool from "../config/db";
import { generateClaimNumber } from "../services/claimNumber";

// ---------------- Types ----------------
interface Expenses {
  travel_from: string | null;
  travel_to: string | null;
  travel_kms: number;
  travel_rate: number;
  meeting_cost: number;
  night_out_days: number;
  night_out_allowance: number;
  quarterly_airtime_allowance: number;
  airtime_period_from: string | null;
  airtime_period_to: string | null;
  subtotal: number;
}

interface CertificationEntry {
  name: string | null;
  date: string | null;
  signature_file?: string | null;
}

interface Certifications {
  received: CertificationEntry;
  checked: CertificationEntry;
  approved: CertificationEntry;
  paid: { name: string | null; date: string | null };
}

interface Files {
  receipts: string[];
}

const router = Router();
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ---------------- Multer ----------------
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(
      file.originalname
    )}`;
    cb(null, unique);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const uploadFields = upload.fields([
  { name: "receipts", maxCount: 20 },
  { name: "signature_received", maxCount: 1 },
  { name: "signature_checked", maxCount: 1 },
  { name: "signature_approved", maxCount: 1 },
]);

// =======================================================
// POST /claims — create a claim
// (kept as you provided and working)
// =======================================================
router.post("/", uploadFields, async (req, res) => {
  try {
    const body = req.body;

    const travel_kms = Number(body.travel_kms || 0);
    const travel_rate = Number(body.travel_rate || 50);
    const meeting_cost = Number(body.meeting_cost || 12000);
    const night_out_days = Number(body.night_out_days || 0);
    const night_out_allowance = night_out_days * 6000;
    const quarterly_airtime_allowance = Number(body.quarterly_airtime_allowance || 0);

    const travel_subtotal = travel_kms * 2 * travel_rate;
    const total =
      travel_subtotal +
      meeting_cost +
      night_out_allowance +
      quarterly_airtime_allowance;

    const expenses: Expenses = {
      travel_from: body.travel_from || null,
      travel_to: body.travel_to || null,
      travel_kms,
      travel_rate,
      meeting_cost,
      night_out_days,
      night_out_allowance,
      quarterly_airtime_allowance,
      airtime_period_from: body.airtime_period_from || null,
      airtime_period_to: body.airtime_period_to || null,
      subtotal: travel_subtotal,
    };

    // files
    const files = req.files as { [field: string]: Express.Multer.File[] };
    const filesSaved: Files = { receipts: [] };
    if (files?.["receipts"]) {
      filesSaved.receipts = files["receipts"].map((f) => f.filename);
    }

    const certifications: Certifications = {
      received: {
        name: body.received_name || null,
        date: body.received_date || null,
        signature_file: files?.["signature_received"]?.[0]?.filename || null,
      },
      checked: { name: null, date: null, signature_file: null },
      approved: { name: null, date: null, signature_file: null },
      paid: { name: null, date: null },
    };

    const claimNumber = generateClaimNumber();

    const conn = await pool.getConnection();
    try {
      const [result] = await conn.query(
        `INSERT INTO claims 
        (claim_number, claimant_name, date_from, date_to, nature_of_meeting, mobile_no, 
         expenses, total, files, certifications, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          claimNumber,
          body.claimant_name || null,
          body.date_from || null,
          body.date_to || null,
          body.nature_of_meeting || null,
          body.mobile_no || null,
          JSON.stringify(expenses),
          total,
          JSON.stringify(filesSaved),
          JSON.stringify(certifications),
          "submitted",
        ]
      );

      res.status(201).json({ id: (result as any).insertId, claimNumber });
    } finally {
      conn.release();

      // Send notification email
      try {
        await sendNotification({
          subject: `New Claim Submitted: ${claimNumber}`,
          text: `A new claim has been submitted by ${body.claimant_name}.
Claim Number: ${claimNumber}
Total: ${total.toLocaleString()} Ksh
Please review it in the admin panel.`,
        });
      } catch (emailErr) {
        console.error("Failed to send notification email", emailErr);
      }
    }
  } catch (err) {
    console.error("Error saving claim", err);
    res.status(500).json({ error: "Failed saving claim" });
  }
});

// =======================================================
// Helper: parse JSON cols → flat response
// =======================================================
function mapClaim(row: any) {
  let expenses: any = {};
  let certifications: any = {};
  let files: any = {};

  try {
    expenses = JSON.parse(row.expenses || "{}");
  } catch {}
  try {
    certifications = JSON.parse(row.certifications || "{}");
  } catch {}
  try {
    files = JSON.parse(row.files || "{}");
  } catch {}

  return {
    ...row,
    // merge real expense values
    travel_from: expenses.travel_from ?? null,
    travel_to: expenses.travel_to ?? null,
    travel_kms: expenses.travel_kms ?? 0,
    travel_rate: expenses.travel_rate ?? 0,
    meeting_cost: expenses.meeting_cost ?? 0,
    night_out_days: expenses.night_out_days ?? 0,
    night_out_allowance: expenses.night_out_allowance ?? 0,
    quarterly_airtime_allowance: expenses.quarterly_airtime_allowance ?? 0,
    airtime_period_from: expenses.airtime_period_from ?? null,
    airtime_period_to: expenses.airtime_period_to ?? null,
    subtotal: expenses.subtotal ?? 0,
    certifications,
    files,
    received_name: certifications.received?.name || null,
    received_date: certifications.received?.date || null,
    signature_received: certifications.received?.signature_file || null,
    checked_name: certifications.checked?.name || null,
    checked_date: certifications.checked?.date || null,
    signature_checked: certifications.checked?.signature_file || null,
    approved_name: certifications.approved?.name || null,
    approved_date: certifications.approved?.date || null,
    signature_approved: certifications.approved?.signature_file || null,
    paid_by: certifications.paid?.name || null,
    paid_date: certifications.paid?.date || null,
  };
}

// =======================================================
// GET /claims?status=... — list claims
// =======================================================
router.get("/", async (req, res) => {
  const { status } = req.query;
  try {
    const conn = await pool.getConnection();
    try {
      let sql = "SELECT * FROM claims";
      const params: any[] = [];
      if (status) {
        const statuses = (status as string).split(",");
        sql += " WHERE status IN (" + statuses.map(() => "?").join(",") + ")";
        params.push(...statuses);
      }
      const [rows] = await conn.query(sql, params);
      const mapped = (rows as any[]).map(mapClaim);
      res.json(mapped);
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("Error fetching claims", err);
    res.status(500).json({ error: "Failed fetching claims" });
  }
});

// =======================================================
// GET /claims/:id — fetch single claim
// (restored original logic you used)
// =======================================================
router.get("/:id", async (req, res) => {
  try {
    const conn = await pool.getConnection();
    try {
      const [rows] = await conn.query("SELECT * FROM claims WHERE id = ?", [req.params.id]);
      if ((rows as any).length === 0) return res.status(404).json({ error: "Not found" });
      res.json(mapClaim((rows as any)[0]));
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("Error fetching claim", err);
    res.status(500).json({ error: "Failed fetching claim" });
  }
});

// =======================================================
// PATCH endpoints
// (kept semantics but made JSON updates robust — use COALESCE->JSON_OBJECT())
// =======================================================

router.patch("/:id/check", async (req, res) => {
  try {
    const { checked_name, checked_date } = req.body;
    const conn = await pool.getConnection();
    try {
      // Ensure certifications JSON exists before setting keys
      await conn.query(
        `UPDATE claims 
         SET status = 'checked',
             certifications = JSON_SET(COALESCE(certifications, JSON_OBJECT()), '$.checked.name', ?, '$.checked.date', ?)
         WHERE id = ?`,
        [checked_name, checked_date, req.params.id]
      );
      res.json({ success: true });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("Error checking claim", err);
    res.status(500).json({ error: "Failed to check claim" });
  }
});

router.patch("/:id/approve", async (req, res) => {
  try {
    const { approved_name, approved_date } = req.body;
    const conn = await pool.getConnection();
    try {
      await conn.query(
        `UPDATE claims 
         SET status = 'approved',
             certifications = JSON_SET(COALESCE(certifications, JSON_OBJECT()), '$.approved.name', ?, '$.approved.date', ?)
         WHERE id = ?`,
        [approved_name, approved_date, req.params.id]
      );
      res.json({ success: true });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("Error approving claim", err);
    res.status(500).json({ error: "Failed to approve claim" });
  }
});

router.patch("/:id/pay", async (req, res) => {
  try {
    const { paid_by, paid_date } = req.body;
    const conn = await pool.getConnection();
    try {
      await conn.query(
        `UPDATE claims 
         SET status = 'paid',
             certifications = JSON_SET(COALESCE(certifications, JSON_OBJECT()), '$.paid.name', ?, '$.paid.date', ?)
         WHERE id = ?`,
        [paid_by, paid_date, req.params.id]
      );
      res.json({ success: true });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("Error marking claim paid", err);
    res.status(500).json({ error: "Failed to mark paid" });
  }
});

export default router;
