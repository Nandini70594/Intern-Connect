const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const SECURITY_QUESTIONS = require("../constants/securityQuestions");

router.post("/signup", async (req, res) => {
  let { name, email, password, role, security_answers } = req.body;
  if (!Array.isArray(security_answers) || security_answers.length !== 3)
      return res.status(400).json({ message: "Answer all security questions" });
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  name = name.trim();
  email = email.trim();

  if (!["student", "company"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const [existing] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [a1, a2, a3] = await Promise.all(
      security_answers.map(ans => bcrypt.hash(ans.trim().toLowerCase(), 10))
    );
    
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role, security_answer_1_hash, security_answer_2_hash, security_answer_3_hash) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name, email, hashedPassword, role, a1, a2, a3]
    );

    res.status(201).json({
      user: {
        id: result.insertId,
        name,
        email,
        role,
      },
    });

  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error during signup" });
  }
});

router.get("/security-questions", (req, res) => {
  res.json({ questions: SECURITY_QUESTIONS });
});

router.post("/forgot-password/step1", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });

  const [users] = await db.query("SELECT id FROM users WHERE email = ?", [email.trim()]);
  if (!users.length)
    return res.status(404).json({ message: "Email not registered" });

  res.json({ questions: SECURITY_QUESTIONS });
});


router.post("/forgot-password/step2", async (req, res) => {
  const { email, answers } = req.body; 
  if (!email || !Array.isArray(answers) || answers.length !== 3)
    return res.status(400).json({ message: "Email and answers required" });

  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email.trim()]);
  if (!users.length)
    return res.status(404).json({ message: "Email not registered" });

  const user = users[0];
  const match = await Promise.all([
    bcrypt.compare(answers[0].trim().toLowerCase(), user.security_answer_1_hash),
    bcrypt.compare(answers[1].trim().toLowerCase(), user.security_answer_2_hash),
    bcrypt.compare(answers[2].trim().toLowerCase(), user.security_answer_3_hash)
  ]);
  if (match.some(v => !v))
    return res.status(401).json({ message: "One or more answers are incorrect" });

  res.json({ ok: true });
});

router.post("/forgot-password/reset", async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword)
    return res.status(400).json({ message: "Email and new password required" });

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await db.query("UPDATE users SET password = ? WHERE email = ?", [hashedPassword, email.trim()]);
  res.json({ message: "Password updated! Please login." });
});

router.post("/login", async (req, res) => {
  let { email, password } = req.body;
  email = email.trim();

  try {
    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = users[0];
    const match = await bcrypt.compare(password, user.password.trim());
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error during login" });
  }
});

module.exports = router;
