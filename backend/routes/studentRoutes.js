const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/profile", async (req, res) => {
  const { studentId } = req.query;
  if (!studentId) return res.status(400).json({ message: "Missing studentId" });

  try {
    const [rows] = await db.query(
      `SELECT name, email, phone, bio, education, certifications, achievements FROM student_profile WHERE user_id = ?`,
      [studentId]
    );
    if (rows.length === 0) {
      return res.json({
        name: "",
        email: "",
        phone: "",
        bio: "",
        education: "",
        certifications: "",
        achievements: ""
      });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Failed to fetch profile", error: err.message });
  }
});

router.get('/profile-score', async (req, res) => {
  const { studentId } = req.query;
  if (!studentId) return res.status(400).json({ error: 'Missing studentId' });

  try {
    const [rows] = await db.query('SELECT name, email, phone, bio, education, certifications, achievements FROM student_profile WHERE user_id = ?', [studentId]);
    if (rows.length === 0) return res.json({ score: 0 });

    const profile = rows[0];
    const fields = ['name', 'email', 'phone', 'bio', 'education', 'certifications', 'achievements'];
    const filled = fields.filter((f) => profile[f] && profile[f].trim() !== '').length;
    const score = Math.round((filled / fields.length) * 100);

    res.json({ score });
  } catch (err) {
    console.error('Profile score error:', err);
    res.status(500).json({ error: 'Failed to calculate profile score' });
  }
});

router.post("/profile", async (req, res) => {
  const { studentId, name, email, phone, bio, education, certifications, achievements } = req.body;

  if (!studentId || !name || !email) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const [existing] = await db.query(`SELECT * FROM student_profile WHERE user_id = ?`, [studentId]);

    if (existing.length > 0) {
      await db.query(
        `UPDATE student_profile SET name=?, email=?, phone=?, bio=?, education=?, certifications=?, achievements=? WHERE user_id=?`,
        [name, email, phone, bio, education, certifications, achievements, studentId]
      );
      res.json({ message: "Profile updated successfully!" });
    } else {
      await db.query(
        `INSERT INTO student_profile (user_id, name, email, phone, bio, education, certifications, achievements) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [studentId, name, email, phone, bio, education, certifications, achievements]
      );
      res.status(201).json({ message: "Profile created successfully!" });
    }
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
});

router.post('/portfolio', async (req, res) => {
  const { userId, link_type, url } = req.body;
  if (!userId || !link_type || !url) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    await db.query(
      'INSERT INTO student_portfolio_links (user_id, link_type, url) VALUES (?, ?, ?)',
      [userId, link_type, url]
    );
    res.status(201).json({ message: 'Portfolio link added' });
  } catch (err) {
    console.error('Add portfolio error:', err);
    res.status(500).json({ message: 'Failed to add portfolio link', error: err.message });
  }
});

router.get('/portfolio', async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ message: 'Missing userId' });

  try {
    const [rows] = await db.query(
      'SELECT id, link_type, url FROM student_portfolio_links WHERE user_id = ?',
      [userId]
    );
    res.json({ portfolios: rows });
  } catch (err) {
    console.error('Portfolio fetch error:', err);
    res.status(500).json({ message: 'Failed to fetch portfolios', error: err.message });
  }
});

router.put('/portfolio/:id', async (req, res) => {
  const { id } = req.params;
  const { userId, link_type, url } = req.body;

  if (!userId || !link_type || !url) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [existing] = await db.query('SELECT * FROM student_portfolio_links WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Portfolio link not found' });
    }

    await db.query('UPDATE student_portfolio_links SET link_type = ?, url = ? WHERE id = ? AND user_id = ?', [link_type, url, id, userId]);
    res.json({ message: 'Portfolio link updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update portfolio link', error: err.message });
  }
});

router.delete('/portfolio/:id', async (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const [existing] = await db.query('SELECT * FROM student_portfolio_links WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Portfolio link not found' });
    }

    await db.query('DELETE FROM student_portfolio_links WHERE id = ? AND user_id = ?', [id, userId]);
    res.json({ message: 'Portfolio link deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete portfolio link', error: err.message });
  }
});

module.exports = router;
