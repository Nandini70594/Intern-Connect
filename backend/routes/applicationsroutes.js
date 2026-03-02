const express = require("express");
const router = express.Router();
const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const allowedExts = ['.pdf', '.doc', '.docx'];

    const extname = allowedExts.includes(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedMimes.includes(file.mimetype);

    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error('Only .pdf, .doc and .docx files are allowed'));
    }
  },
});

router.post("/", upload.single('resume'), async (req, res) => {
  const { userId, internshipId, name, email, coverLetter } = req.body;
  const resumePath = req.file ? 'uploads/' + req.file.filename : null;

  if (!userId || !internshipId || !name || !email || !resumePath) {
    if (resumePath) fs.unlinkSync(resumePath);
    return res.status(400).json({ message: "Missing required application details." });
  }

  try {
    const [existing] = await db.query(
      "SELECT * FROM applications WHERE student_id = ? AND internship_id = ?",
      [userId, internshipId]
    );

    if (existing.length > 0) {
      fs.unlinkSync(resumePath);
      return res.status(409).json({ message: "You have already applied to this internship." });
    }

    await db.query(
      `INSERT INTO applications 
        (student_id, internship_id, applicant_name, applicant_email, resume_path, cover_letter, applied_at) 
        VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [userId, internshipId, name, email, resumePath, coverLetter]
    );

    res.status(201).json({ message: "Application submitted successfully." });
  } catch (err) {
    console.error("Application POST route error:", err);
    if (resumePath) fs.unlinkSync(resumePath);
    res.status(500).json({ message: "Failed to submit application.", error: err.message });
  }
});

router.get('/received', async (req, res) => {
  const company = req.query.company;
  if (!company) return res.status(400).json({ message: "Company name is required" });

  const query = `
    SELECT
      a.id AS application_id,
      a.cover_letter,
      a.resume_path,
      a.status,
      a.applied_at,
      sp.name AS student_name,
      sp.email AS student_email,
      sp.phone AS student_phone,
      sp.bio AS student_bio,
      sp.education AS student_education,
      i.title AS internship_title
    FROM applications a
    INNER JOIN internship i ON a.internship_id = i.id
    INNER JOIN student_profile sp ON a.student_id = sp.user_id
    WHERE i.company = ?
    ORDER BY a.applied_at DESC
  `;

  try {
    const [rows] = await db.query(query, [company]);
    res.json({ applications: rows });
  } catch (error) {
    console.error("Failed to fetch applications:", error.message);
    res.status(500).json({ message: "Failed to fetch applications", error: error.message });
  }
});

router.get('/count', async (req, res) => {
  const studentId = req.query.studentId;
  if (!studentId) {
    return res.status(400).json({ message: "Missing studentId" });
  }
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS count FROM applications WHERE student_id = ?", 
      [studentId]
    );
    res.json({ count: rows[0].count });
  } catch (err) {
    console.error("Application count error:", err);
    res.status(500).json({ message: "Failed to get applications count" });
  }
});

router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const [applications] = await db.query(
      `SELECT a.id, a.internship_id, i.title, i.company, a.status, a.applied_at
        FROM applications a
        JOIN internship i ON a.internship_id = i.id
        WHERE a.student_id = ?`,
      [userId]
    );
    res.json(applications);
  } catch (err) {
    console.error("Fetch applications error:", err);
    res.status(500).json({ message: "Failed to retrieve applications." });
  }
});

router.put('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, status_message } = req.body;

  if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const sql = 'UPDATE applications SET status=?, status_message=? WHERE id=?';
  db.query(sql, [status, status_message, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database update failed.' });
    }
    res.json({ success: true });
  });
});

module.exports = router;
