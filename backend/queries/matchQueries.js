module.exports = {
  getMatches: `
    SELECT s.name, s.email, i.title, i.company
    FROM Student s
    JOIN StudentSkill ss ON s.id = ss.student_id
    JOIN InternshipSkill iskill ON ss.skill_id = iskill.skill_id
    JOIN Internship i ON iskill.internship_id = i.id
    GROUP BY s.name, i.title
  `
};
