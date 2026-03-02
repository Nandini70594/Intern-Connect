const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
  const userId = req.query.userId || 0;

  const query = `
    SELECT 
      i.id,
      i.title,
      i.company,
      i.location,
      i.stipend,
      i.description,
      date_posted, 
      last_date_to_apply, 
      duration,
      GROUP_CONCAT(DISTINCT s.name SEPARATOR ',') AS skills_list,
      COUNT(DISTINCT a.id) AS applicants_count,
      IF(SUM(CASE WHEN a.student_id = ? THEN 1 ELSE 0 END) > 0, TRUE, FALSE) AS applied_by_user,
      MAX(a.applied_at) AS last_application_date
    FROM internship i
    LEFT JOIN internshipskill iskl ON i.id = iskl.internship_id
    LEFT JOIN skill s ON iskl.skill_id = s.id
    LEFT JOIN applications a ON i.id = a.internship_id
    GROUP BY i.id
    ORDER BY i.id;
  `;

  try {
    const [internships] = await db.query(query, [userId]);

    for (const internship of internships) {
      const [result] = await db.query(
        'SELECT COUNT(*) AS count FROM internship_tests WHERE internship_id = ?',
        [internship.id]
      );
      internship.hasTest = result[0].count > 0;
    }

    const formatted = internships.map(i => ({
      id: i.id,
      title: i.title,
      company: i.company,
      location: i.location,
      stipend: i.stipend,
      description: i.description,
      date_posted: i.date_posted,
      last_date_to_apply: i.last_date_to_apply,
      duration: i.duration,
      skills: i.skills_list ? i.skills_list.split(',').map(s => s.trim()) : [],
      applicantsCount: i.applicants_count,
      appliedByUser: i.applied_by_user,
      lastApplicationDate: i.last_application_date,
      hasTest: i.hasTest,
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Internship GET route error:", err);
    res.status(500).json({ message: "Failed to fetch internships", error: err.message });
  }
});

router.get('/posted', async (req, res) => {
  const company = req.query.company;
  if (!company) return res.status(400).json({ message: "Company name required" });

  try {
    const [internships] = await db.query(`
      SELECT 
        i.*,
        GROUP_CONCAT(DISTINCT s.name) AS skills_list
      FROM internship i
      LEFT JOIN internshipskill ik ON i.id = ik.internship_id
      LEFT JOIN skill s ON ik.skill_id = s.id
      WHERE i.company = ?
      GROUP BY i.id
      ORDER BY i.id;
    `, [company]);

    for (const internship of internships) {
      const [result] = await db.query(
        'SELECT COUNT(*) AS count FROM internship_tests WHERE internship_id = ?',
        [internship.id]
      );
      internship.hasTest = result[0].count > 0;
    }

    res.json({ internships });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch internships", error: err.message });
  }
});

router.get("/applications-summary", async (req, res) => {
  const { company, search } = req.query;
  if (!company) return res.status(400).json({ message: "Company name required" });

  let sql = `
    SELECT i.id, i.title, i.location, i.stipend, COUNT(a.id) AS applicantCount 
    FROM internship i
    LEFT JOIN applications a ON i.id = a.internship_id
    WHERE i.company = ?
  `;

  const params = [company];

  if (search && search.length > 0) {
    sql += " AND i.title LIKE ?";
    params.push(`%${search}%`);
  }

  sql += " GROUP BY i.id ORDER BY i.id DESC";

  try {
    const [rows] = await db.query(sql, params);
    res.json({ internships: rows });
  } catch (error) {
    console.error("Failed to fetch applications summary:", error);
    res.status(500).json({ message: "Failed to fetch applications summary", error: error.message });
  }
});

router.get("/:internshipId/applicants", async (req, res) => {
  const { internshipId } = req.params;
  if (!internshipId) return res.status(400).json({ message: "Missing internshipId" });

  const sql = `
    SELECT a.id AS application_id,
           sp.name AS student_name,
           sp.email AS student_email,
           sp.phone AS student_phone,
           sp.bio AS student_bio,
           sp.education AS student_education,
           a.cover_letter,
           a.resume_path,
           a.applied_at,
           itr.score AS test_score,
           itr.status AS test_status
    FROM applications a
    INNER JOIN student_profile sp ON a.student_id = sp.user_id
    LEFT JOIN internship_test_results itr
      ON itr.student_id = a.student_id
      AND itr.test_id = (
          SELECT t.id
          FROM internship_tests t
          WHERE t.internship_id = a.internship_id
          ORDER BY t.id DESC LIMIT 1
      )
    WHERE a.internship_id = ?
    ORDER BY a.applied_at DESC
  `;

  try {
    const [rows] = await db.query(sql, [internshipId]);
    res.json({ applicants: rows });
  } catch (error) {
    console.error("Failed to fetch applicants:", error);
    res.status(500).json({ message: "Failed to fetch applicants", error: error.message });
  }
});


router.get('/company-stats', async (req, res) => {
  const company = req.query.company;
  if (!company) return res.status(400).json({ message: "Company name required" });

  try {
    const [[{ internshipsCount }]] = await db.query(
      "SELECT COUNT(*) AS internshipsCount FROM internship WHERE company = ?",
      [company]
    );

    const [[{ totalApplications }]] = await db.query(`
      SELECT COUNT(*) AS totalApplications
      FROM applications a
      INNER JOIN internship i ON i.id = a.internship_id
      WHERE i.company = ?
    `, [company]);

    const [[{ matches }]] = await db.query(`
      SELECT COUNT(*) AS matches FROM (
        SELECT DISTINCT sp.user_id, i.id AS internship_id
        FROM internship i
        JOIN internshipskill iskill ON i.id = iskill.internship_id
        JOIN studentskill ss ON iskill.skill_id = ss.skill_id
        JOIN student_profile sp ON ss.student_id = sp.user_id
        WHERE i.company = ?
      ) AS unique_matches
    `, [company]);

    res.json({
      internshipsCount,
      totalApplications,
      matches
    });
  } catch (error) {
    console.error("Error in /company-stats:", error);
    res.status(500).json({ message: "Failed to fetch company stats", error: error.message });
  }
});

router.post("/", async (req, res) => {
  const { title, description, location, stipend, required_skills, company, date_posted, last_date_to_apply, duration } = req.body;

  if (!title || !description || !company) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO internship (title, company, description, location, stipend, date_posted, last_date_to_apply, duration) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [title, company, description, location, stipend, date_posted, last_date_to_apply, duration]
    );

    const internshipId = result.insertId;

    if (Array.isArray(required_skills) && required_skills.length > 0) {
      const pairs = required_skills.map(skillId => [internshipId, skillId]);
      await db.query("INSERT INTO internshipskill (internship_id, skill_id) VALUES ?", [pairs]);
    }

    res.status(201).json({ message: "Internship posted successfully", internshipId });
  } catch (error) {
    console.error("Error posting internship:", error);
    res.status(500).json({ message: "Failed to post internship", error: error.message });
  }
});

function toMysqlDatetime(date) {
  if (!date) return null;
  const d = new Date(date);
  const pad = num => (num < 10 ? '0' + num : num);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  let { title, description, location, stipend, required_skills, date_posted, last_date_to_apply, duration } = req.body;

  if (!title || !description) {
    return res.status(400).json({ message: "Title and description are required" });
  }

  try {
    const dp = toMysqlDatetime(date_posted);
    const lda = toMysqlDatetime(last_date_to_apply);

    await db.query(
      "UPDATE internship SET title=?, description=?, location=?, stipend=?, date_posted=?, last_date_to_apply=?, duration=? WHERE id=?",
      [title, description, location, stipend, dp, lda, duration, id]
    );

    await db.query("DELETE FROM internshipskill WHERE internship_id = ?", [id]);

    if (Array.isArray(required_skills) && required_skills.length > 0) {
      const pairs = required_skills.map(skillId => [id, skillId]);
      await db.query("INSERT INTO internshipskill (internship_id, skill_id) VALUES ?", [pairs]);
    }

    res.json({ message: "Internship updated successfully" });
  } catch (error) {
    console.error("Error updating internship:", error);
    res.status(500).json({ message: "Failed to update internship", error: error.message });
  }
});


router.get('/:internshipId', async (req, res) => {
  const { internshipId } = req.params;
  try {
    const [tests] = await db.query(
      'SELECT * FROM internship_tests WHERE internship_id = ? ORDER BY id DESC LIMIT 1',
      [internshipId]
    );
    if (tests.length === 0)
      return res.status(404).json({ message: 'No tests found for this internship' });
    const test = tests[0];
    const [questions] = await db.query(
      'SELECT * FROM internship_test_questions WHERE test_id = ?',
      [test.id]
    );
    test.questions = questions;
    res.json(test);
  } catch (err) {
    console.error('Failed to get tests:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM internship_test_results WHERE test_id IN (SELECT id FROM internship_tests WHERE internship_id = ?)", [id]);
    await db.query("DELETE FROM internship_test_questions WHERE test_id IN (SELECT id FROM internship_tests WHERE internship_id = ?)", [id]);
    await db.query("DELETE FROM internship_tests WHERE internship_id = ?", [id]);
    await db.query("DELETE FROM applications WHERE internship_id = ?", [id]);
    await db.query("DELETE FROM internshipskill WHERE internship_id = ?", [id]);
    await db.query("DELETE FROM internship WHERE id = ?", [id]);
    res.json({ message: "Internship deleted successfully" });
  } catch (error) {
    console.error("Error deleting internship:", error);
    res.status(500).json({ message: "Failed to delete internship", error: error.message });
  }
});

module.exports = router;
