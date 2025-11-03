import { Router } from "express";
import multer from "multer";
import pool from "../config/db";

const router = Router();
const upload = multer({ dest: "uploads/" });

router.post("/", upload.array("attachments"), async (req, res) => {
  try {
    const { representative_name, mhu_name, meeting_date, issue_description, category, recommended_action, urgency } = req.body;

    const attachments = req.files
      ? (req.files as Express.Multer.File[]).map((f) => f.filename).join(",")
      : null;

    await pool.query(
      `INSERT INTO board_issues (representative_name, mhu_name, meeting_date, issue_description, category, recommended_action, urgency, attachments)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [representative_name, mhu_name, meeting_date, issue_description, category, recommended_action, urgency, attachments]
    );

    res.json({ message: "Board issue saved successfully" });
  } catch (error) {
    console.error("Error saving board issue:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
