module.exports = {
  insertInternship: "INSERT INTO Internship (title, company, description, location, stipend) VALUES (?, ?, ?, ?, ?)",
  getAllInternships: "SELECT * FROM Internship",
  getInternshipById: "SELECT * FROM Internship WHERE id=?",
  updateInternship: "UPDATE Internship SET title=?, company=?, description=?, location=?, stipend=? WHERE id=?",
  deleteInternship: "DELETE FROM Internship WHERE id=?"
};
