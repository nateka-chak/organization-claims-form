import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import axios from "axios";
import pool from "../config/db";

const router = Router();
const upload = multer({ dest: "uploads/signatures" });

// ✅ Font paths (only Regular since you don’t have Bold)
const fontRegular = path.resolve(__dirname, "../client/fonts/GillSansMT.ttf");

// ✅ Use frontend-served logo
const logoUrl = "http://197.232.14.151:6688/chak-claims-form/CHAKlogo.png";

/** Helper to fetch remote logo as buffer */
async function fetchImageBuffer(url: string): Promise<Buffer | null> {
  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(response.data, "binary");
  } catch (err) {
    console.error("⚠️ Could not fetch logo:");
    return null;
  }
}

/** POST Conflict of Interest Form */
router.post("/", upload.single("signature"), async (req: Request, res: Response) => {
  try {
    const { name, committee, meeting_agenda, disclosures, date_submitted } = req.body;
    const signatureFile = req.file ? req.file.filename : null;

    // Save to DB
    const [result] = await pool.query(
      `INSERT INTO conflict_forms 
       (name, committee, meeting_agenda, disclosures, signature, date_submitted) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, committee, meeting_agenda, disclosures, signatureFile, date_submitted]
    );

    const insertedId = (result as any).insertId;

    // =========================
    // Generate PDF copy
    // =========================
    const pdfDir = path.join(__dirname, "../../uploads/conflictpdfs");
    if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });

    const pdfPath = path.join(pdfDir, `conflict_form_${insertedId}.pdf`);
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const stream = fs.createWriteStream(pdfPath);
    doc.pipe(stream);

    // ✅ Register fonts
    if (fs.existsSync(fontRegular)) {
      doc.registerFont("GillSans", fontRegular);
    } else {
      doc.registerFont("GillSans", "Helvetica");
    }
    doc.registerFont("GillSans-Bold", "Helvetica-Bold");

    // ✅ Fetch & render CHAK Logo
    const logoBuffer = await fetchImageBuffer(logoUrl);
    if (logoBuffer) {
      const logoX = (doc.page.width - 80) / 2;
      doc.image(logoBuffer, logoX, 40, { fit: [80, 80] });
      doc.moveDown(5);
    }

    // --- Header ---
    doc.font("GillSans-Bold")
      .fontSize(13)
      .text("CHRISTIAN HEALTH ASSOCIATION OF KENYA", { align: "center" });
    doc.moveDown(0.5);
    doc.font("GillSans-Bold")
      .fontSize(11)
      .text("CONFLICT OF INTEREST DISCLOSURE FORM", { align: "center" });
    doc.moveDown(1);

    // --- Intro ---
    doc.font("GillSans").fontSize(8).lineGap(2)
      .text(
        "THIS FORM should indicate whether one has a personal, economic or business interest(s) that may give rise to a real or apparent conflict of interest with CHAK.",
        { align: "justify" }
      )
      .moveDown(0.5)
      .text(
        "THIS DECLARATION applies, to the best of my knowledge, to all members of my immediate family (spouse, domestic partner, children, siblings and parents). In the event facts change in the future that may create an apparent or potential conflict of interest, I agree to notify CHAK in writing.",
        { align: "justify" }
      )
      .moveDown(1);

    // --- Declarations ---
    doc.font("GillSans").text("1. I have read and understood the Policy on Conflict of Interest.");
    doc.text(`2. Having read the Agenda for the Governance Meeting of: ${meeting_agenda || ""}`);
    doc.text("3. I declare that:").moveDown(0.5);

    const declarationList = [
      "a) Neither I nor my family has a personal or financial interest or business relationship which competes with or conflicts with the interest of CHAK.",
      "b) Neither I nor my family are or have been an employee, officer, director, board member, shareholder, or trustee of an organization doing business with or affiliated to CHAK.",
      "c) Neither I nor my family receive/have received financial benefits from any enterprise (excluding less than five percent (5%) ownership in any entity with traded securities) which is or has been doing business with or is a competitor of CHAK.",
      "d) Neither I nor my family receive/received any payments or gifts, monetary or non-monetary from entities, suppliers, donors or agencies of CHAK.",
      "e) Neither I nor my family have any interest in any legal proceedings involving CHAK.",
      "f) Neither I nor my family have any interest in the Agenda of this meeting."
    ];
    declarationList.forEach((d) => {
      doc.font("GillSans").fontSize(8).text(d, { align: "justify", indent: 20 }).moveDown(0.3);
    });

    // --- Disclosures ---
    doc.moveDown(1);
    doc.font("GillSans-Bold").text("Except as disclosed below:");
    const parsedDisclosures = JSON.parse(disclosures || "[]");
    parsedDisclosures.forEach((d: string, i: number) => {
      doc.font("GillSans").text(`${i + 1}. ${d || "..................................................."}`);
    });
    for (let i = parsedDisclosures.length; i < 4; i++) {
      doc.font("GillSans").text(`${i + 1}. ....................................................................................................`);
    }

    // --- Certification ---
    doc.moveDown(1);
    doc.font("GillSans").text(
      "I understand that this information will be held by the Secretariat for a period of five years.",
      { align: "justify" }
    );
    doc.text(
      "I understand that, upon completion, this form will be available to anyone upon a formal request.",
      { align: "justify" }
    );
    doc.moveDown(0.5);
    doc.text(
      "I hereby certify that the information set forth above is true and complete to the best of my knowledge.",
      { align: "justify" }
    );

    // --- Signature Section ---
    doc.moveDown(2);

    doc.font("GillSans").fontSize(10)
      .text(`Name: ${name || "_____________________"}`, 50, 650)
      .text(`Date: ${date_submitted || "____________"}`, 400, 650);

    doc.text("Signature:", 50, 690);
    if (signatureFile) {
      const sigPath = path.join(__dirname, "../../uploads/signatures", signatureFile);
      if (fs.existsSync(sigPath)) {
        doc.image(sigPath, 300, 685, { fit: [120, 40] }); // ✅ restored your placement
      }
    }

    // Committee footer
    doc.moveDown(5);
    doc.text(`EXCO/Trustees/Committee: ${committee || "________________________"}`, 50);

    doc.end();

    stream.on("finish", async () => {
      await pool.query("UPDATE conflict_forms SET pdf_path=? WHERE id=?", [pdfPath, insertedId]);
    });

    res.json({ success: true, id: insertedId, pdf: pdfPath });
  } catch (err: any) {
    console.error("Error saving conflict form:", err);
    res.status(500).json({ error: "Failed to save form" });
  }
});

/** GET all conflict forms */
router.get("/", async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query("SELECT * FROM conflict_forms ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching conflict forms:", err);
    res.status(500).json({ error: "Failed to fetch conflict forms" });
  }
});

/** GET single conflict form */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM conflict_forms WHERE id = ?", [id]);
    if ((rows as any).length === 0) return res.status(404).json({ error: "Not found" });
    res.json((rows as any)[0]);
  } catch (err) {
    console.error("Error fetching conflict form:", err);
    res.status(500).json({ error: "Failed to fetch form" });
  }
});

/** Serve PDF files */
router.get("/pdf/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM conflict_forms WHERE id = ?", [id]);
    if ((rows as any).length === 0) return res.status(404).json({ error: "Not found" });

    const form = (rows as any)[0];
    if (!form.pdf_path) return res.status(404).json({ error: "PDF not generated" });

    res.download(form.pdf_path);
  } catch (err) {
    console.error("Error downloading PDF:", err);
    res.status(500).json({ error: "Failed to download PDF" });
  }
});

export default router;
