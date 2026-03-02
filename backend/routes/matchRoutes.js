const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/student/:studentId', async (req, res) => {
  const studentId = req.params.studentId;

  const sql = `
    SELECT 
      i.id,
      i.title,
      i.company,
      i.location,
      i.stipend,
      i.description,
      GROUP_CONCAT(DISTINCT s.name SEPARATOR ',') AS skills_list,
      COUNT(DISTINCT a.id) AS applicants_count,
      IF(SUM(CASE WHEN a.student_id = ? THEN 1 ELSE 0 END) > 0, TRUE, FALSE) AS applied_by_user,
      MAX(a.applied_at) AS last_application_date
    FROM internship i
    JOIN internshipskill ik ON i.id = ik.internship_id
    JOIN skill s ON ik.skill_id = s.id
    JOIN studentskill ss ON ik.skill_id = ss.skill_id AND ss.student_id = ?
    LEFT JOIN applications a ON i.id = a.internship_id
    GROUP BY i.id
    ORDER BY i.id;
  `;

  try {
    const [internships] = await db.query(sql, [studentId, studentId]);

    const formatted = internships.map(i => ({
      id: i.id,
      title: i.title,
      company: i.company,
      location: i.location,
      stipend: i.stipend,
      description: i.description,
      skills: i.skills_list ? i.skills_list.split(',').map(s => s.trim()) : [],
      applicantsCount: i.applicants_count,
      appliedByUser: i.applied_by_user,
      lastApplicationDate: i.last_application_date,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Failed to fetch matched internships:', err);
    res.status(500).json({ message: 'Failed to fetch matched internships', error: err.message });
  }
});

router.get('/company', async (req, res) => {
  const company = req.query.company;
  if (!company) {
    return res.status(400).json({ message: "Company name is required" });
  }

  const sql = `
  SELECT 
  i.id AS internship_id,
  i.title AS internship_title,
  i.company AS company_name,
  sp.user_id AS student_id,
  sp.name AS student_name,
  sp.email AS student_email,
  sp.phone AS student_phone,
  sp.education AS student_education,
  GROUP_CONCAT(DISTINCT s.name) AS student_skills,
  (
    SELECT GROUP_CONCAT(DISTINCT skills2.name)
    FROM internshipskill iskill2
    JOIN skill skills2 ON iskill2.skill_id = skills2.id
    WHERE iskill2.internship_id = i.id
  ) AS required_skills,
  a.cover_letter,
  a.resume_path
FROM internship i
JOIN internshipskill iskill ON i.id = iskill.internship_id
JOIN studentskill ss ON iskill.skill_id = ss.skill_id
JOIN student_profile sp ON ss.student_id = sp.user_id
JOIN skill s ON ss.skill_id = s.id
LEFT JOIN applications a ON a.student_id = sp.user_id AND a.internship_id = i.id
WHERE i.company = 'mastercard'
GROUP BY
  i.id, i.title, i.company, sp.user_id, sp.name, sp.email, sp.phone, sp.education, a.cover_letter, a.resume_path
ORDER BY i.id;
  `;

  try {
    const [rows] = await db.query(sql, [company]);
    const results = rows.map(row => ({
  internship_id: row.internship_id,
  internship_title: row.internship_title,
  company_name: row.company_name,
  student_id: row.student_id,
  student_name: row.student_name,
  student_email: row.student_email,
  student_phone: row.student_phone,
  student_education: row.student_education,
  student_skills: row.student_skills ? row.student_skills.split(',') : [],
  required_skills: row.required_skills ? row.required_skills.split(',') : [],
  cover_letter: row.cover_letter,
  resume_path: row.resume_path
}));

    res.json({ matches: results });
  } catch (error) {
    console.error('Error fetching matched students:', error);
    res.status(500).json({ message: 'Failed to fetch matched students', error: error.message });
  }
});

module.exports = router;


