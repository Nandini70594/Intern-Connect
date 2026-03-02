const express = require("express");
const cors = require("cors");
require("dotenv").config();

const studentRoutes = require("./routes/studentRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const statsRoutes = require("./routes/statsRoutes");
const applicationsroutes = require("./routes/applicationsroutes");
const skillsroutes = require("./routes/skillsroutes"); 
const internshipTestsRouter = require('./routes/internshipTests');
const resumeRoutes = require('./routes/resumeRoutes');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: "http://localhost:8080",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/api/students", studentRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/applications", applicationsroutes); 
app.use("/api/skills", skillsroutes);
app.use('/api/internship-tests', internshipTestsRouter);
app.use('/api', resumeRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const inlineTypes = ['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.txt', '.html', '.doc', '.docx'];

    if (inlineTypes.includes(ext)) {
      res.setHeader('Content-Disposition', 'inline');
    }
  }
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
