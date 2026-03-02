CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'company') NOT NULL,
  security_answer_1_hash VARCHAR(255) NOT NULL,
  security_answer_2_hash VARCHAR(255) NOT NULL,
  security_answer_3_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_profile (
  user_id INT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150),
  phone VARCHAR(20),
  bio TEXT,
  education TEXT,
  certifications TEXT,   
  achievements TEXT,    
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE student_portfolio_links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  link_type VARCHAR(50),   
  url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE internship (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  company VARCHAR(150) NOT NULL,
  description TEXT,
  location VARCHAR(150),
  stipend VARCHAR(50),
  date_posted DATETIME,
  last_date_to_apply DATETIME,
  duration VARCHAR(50)
);

CREATE TABLE skill (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE internshipskill (
  internship_id INT,
  skill_id INT,
  PRIMARY KEY (internship_id, skill_id),
  FOREIGN KEY (internship_id) REFERENCES internship(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skill(id) ON DELETE CASCADE
);

CREATE TABLE studentskill (
  student_id INT,
  skill_id INT,
  level ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
  PRIMARY KEY (student_id, skill_id),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skill(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  internship_id INT NOT NULL,
  applicant_name VARCHAR(100),
  applicant_email VARCHAR(150),
  resume_path VARCHAR(255),
  cover_letter TEXT,
  status ENUM('Pending','Accepted','Rejected') DEFAULT 'Pending',
  status_message TEXT,
  applied_at DATETIME,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (internship_id) REFERENCES internship(id) ON DELETE CASCADE
);

CREATE TABLE internship_tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  internship_id INT NOT NULL,
  test_name VARCHAR(200),
  description TEXT,
  duration_minutes INT,
  passing_score INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (internship_id) REFERENCES internship(id) ON DELETE CASCADE
);

  CREATE TABLE internship_test_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  test_id INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50),     
  options JSON,                  
  correct_answer TEXT,
  FOREIGN KEY (test_id) REFERENCES internship_tests(id) ON DELETE CASCADE
);

CREATE TABLE internship_test_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  test_id INT NOT NULL,
  student_id INT NOT NULL,
  score FLOAT,
  answers JSON,        
  status VARCHAR(50),  
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (test_id) REFERENCES internship_tests(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);