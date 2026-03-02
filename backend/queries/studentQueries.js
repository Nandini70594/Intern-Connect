module.exports = {
  insertStudent: "INSERT INTO Student (name, email, course, year) VALUES (?, ?, ?, ?)",
  getAllStudents: "SELECT * FROM Student",
  getStudentById: "SELECT * FROM Student WHERE id = ?",
  updateStudent: "UPDATE Student SET name=?, email=?, course=?, year=? WHERE id=?",
  deleteStudent: "DELETE FROM Student WHERE id=?"
};
