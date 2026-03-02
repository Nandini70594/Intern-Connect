const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/all", async (req, res) => {
  try {
    const [allSkills] = await db.query("SELECT id AS skill_id, name FROM skill");
    res.json(allSkills);
  } catch (err) {
    console.error("GET /api/skills/all error:", err);
    res.status(500).json({ message: "Failed to fetch all skills.", error: err.message });
  }
});

router.get("/", async (req, res) => {
  const studentId = req.query.userId;
  if (!studentId) return res.status(400).json({ message: "userId is required" });

  try {
    const [skills] = await db.query(`
      SELECT s.id AS skill_id, s.name AS skill_name, ss.level
      FROM studentskill ss
      JOIN skill s ON ss.skill_id = s.id
      WHERE ss.student_id = ?
    `, [studentId]);
    res.json(skills);
  } catch (err) {
    console.error("GET /api/skills error:", err);
    res.status(500).json({ message: "Failed to fetch skills.", error: err.message });
  }
});


router.post("/", async (req, res) => {
  const { userId, skillId, level } = req.body;
  if (!userId || !skillId) {
    return res.status(400).json({ message: "userId and skillId are required" });
  }
  const validLevels = ['beginner', 'intermediate', 'advanced'];
  const levelToUse = validLevels.includes(level) ? level : 'beginner';

  try {
    const [skillExists] = await db.query("SELECT * FROM skill WHERE id=?", [skillId]);
    if (skillExists.length === 0) {
      return res.status(404).json({ message: "Skill does not exist" });
    }
    const [existing] = await db.query(
      "SELECT * FROM studentskill WHERE student_id = ? AND skill_id = ?",
      [userId, skillId]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "Skill already added to user." });
    }
    await db.query(
      "INSERT INTO studentskill (student_id, skill_id, level) VALUES (?, ?, ?)",
      [userId, skillId, levelToUse]
    );
    const [skillInfo] = await db.query(
      "SELECT s.id AS skill_id, s.name AS skill_name, ss.level FROM skill s JOIN studentskill ss ON s.id = ss.skill_id WHERE s.id = ? AND ss.student_id = ?",
      [skillId, userId]
    );
    res.json({ message: "Skill added to user profile.", skill: skillInfo[0] });
  } catch (err) {
    console.error("POST /api/skills error:", err);
    res.status(500).json({ message: "Failed to add skill.", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  
  try {
    const [existing] = await db.query("SELECT * FROM skill WHERE id=?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Skill not found" });
    }

    await db.query("UPDATE skill SET name=? WHERE id=?", [name, id]);
    res.json({ message: "Skill name updated." });
  } catch (err) {
    console.error("PUT /api/skills/:id error:", err);
    res.status(500).json({ message: err.message });
  }
});


router.delete("/:id", async (req, res) => {
  const skillId = req.params.id;
  const userId = req.query.userId;
  
  if (!userId) return res.status(400).json({ message: "userId required for deletion." });

  try {
    const [result] = await db.query(
      "DELETE FROM studentskill WHERE student_id = ? AND skill_id = ?",
      [userId, skillId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Skill not found for this user" });
    }

    res.json({ message: "Skill removed from profile." });
  } catch (err) {
    console.error("DELETE /api/skills/:id error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
