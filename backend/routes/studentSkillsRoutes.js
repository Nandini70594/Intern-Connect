const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/:id/skills", async (req, res) => {
  const studentId = req.params.id;

  try {
    const [skills] = await db.query(
      "SELECT id, name, level FROM skills WHERE student_id = ?",
      [studentId]
    );
    res.json(skills);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch skills", error: err.message });
  }
});

module.exports = router;
