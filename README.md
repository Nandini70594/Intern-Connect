# Intern-Connect
Intern-Connect is a full-stack internship management platform designed to connect students with companies efficiently.
It allows students to explore and apply for internships, while companies can post opportunities, manage applications, and conduct internship tests.

---

## Tech Stack

### Frontend
- React (Vite)
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express.js

### 🗄 Database
- MySQL

### Tools & Utilities
- Git & GitHub
- Postman
- REST APIs



## 📂 Project Structure


Intern-Connect/
│
├── backend/ # Express server, APIs, routes, business logic
├── frontend/ # React (Vite + TypeScript) frontend
├── database/ # ERD and schema files
├── .gitignore
└── README.md


---

## Features

###  Student Features
- User Registration & Login
- Browse Internships
- Apply for Internships
- View Application Status
- Skill Management
- Internship Test Portal
- Student Dashboard

### Company Features
- Company Registration & Login
- Post Internships
- View Applications
- Match Students Based on Skills
- Manage Internship Tests
- Company Dashboard

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/Nandini70594/Intern-Connect.git
cd Intern-Connect

2️⃣ Backend Setup
cd backend
npm install
npm start
Backend will start on:
http://localhost:5000

3️⃣ Frontend Setup
Open a new terminal:
cd frontend
npm install
npm run dev
Frontend will start on:
http://localhost:5173

🔐 Environment Variables

Create a .env file inside the backend folder:
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=internconnect
Make sure your MySQL server is running.

🗃 Database Setup
Open MySQL
Create a new database:
CREATE DATABASE internconnect;
Import the schema from:
database/schema.sql