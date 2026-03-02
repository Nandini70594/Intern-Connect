const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const [students] = await db.query("SELECT COUNT(*) AS total FROM users WHERE role='student'");

    const [internships] = await db.query("SELECT COUNT(*) AS total FROM internship");

    const [matches] = await db.query("SELECT COUNT(*) AS total FROM applications WHERE status='Accepted'");

    res.json({
      students: students[0].total,
      internships: internships[0].total,
      matches: matches[0].total
    });

  } catch (err) {
    console.error("Stats route error:", err);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

module.exports = router;
