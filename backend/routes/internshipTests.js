const express = require('express');
const router = express.Router();
const db = require('../config/db'); 

router.get('/:internshipId', async (req, res) => {
  const { internshipId } = req.params;
  try {
    const [tests] = await db.query(
      'SELECT * FROM internship_tests WHERE internship_id = ? ORDER BY id DESC LIMIT 1',
      [internshipId]
    );
    if (tests.length === 0) return res.status(404).json({ message: 'No tests found for this internship' });
    const test = tests[0];
    const [questions] = await db.query(
      'SELECT id, question_text, question_type, options, correct_answer FROM internship_test_questions WHERE test_id = ?',
      [test.id]
    );
    test.questions = questions;
    res.json(test);
  } catch (err) {
    console.error('Failed to get test:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});


router.post('/', async (req, res) => {
  const { internship_id, test_name, description, duration_minutes, passing_score, questions } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO internship_tests (internship_id, test_name, description, duration_minutes, passing_score) VALUES (?, ?, ?, ?, ?)',
      [internship_id, test_name, description, duration_minutes, passing_score]
    );
    const testId = result.insertId;

    if (Array.isArray(questions)) {
      const questionInserts = questions.map(q => [
        testId,
        q.question_text,
        q.question_type,
        JSON.stringify(q.options || null),
        q.correct_answer || null
      ]);
      await db.query(
        'INSERT INTO internship_test_questions (test_id, question_text, question_type, options, correct_answer) VALUES ?',
        [questionInserts]
      );
    }
    res.status(201).json({ message: 'Test created', testId });
  } catch (err) {
    console.error('Failed to create test:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:testId/submit', async (req, res) => {
  const { testId } = req.params;
  const { studentId, answers } = req.body;
  try {
    const [questions] = await db.query('SELECT * FROM internship_test_questions WHERE test_id = ?', [testId]);
    let score = 0;
    questions.forEach(q => {
      const studentAnswer = answers[q.id];
      if (!studentAnswer) return;
      if (q.correct_answer === studentAnswer) score++;
    });
    const total = questions.length;
    const percent = total > 0 ? (score / total) * 100 : 0;
    const passStatus = percent >= 70 ? 'passed' : 'failed';

    await db.query(
      'INSERT INTO internship_test_results (test_id, student_id, score, answers, status) VALUES (?, ?, ?, ?, ?)',
      [testId, studentId, percent, JSON.stringify(answers), passStatus]
    );

    res.json({ score: percent, status: passStatus });
  } catch (err) {
    console.error('Failed to submit test:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.put('/:testId', async (req, res) => {
  const { testId } = req.params;
  const { test_name, description, duration_minutes, passing_score, questions } = req.body;

  try {
    await db.query(
      'UPDATE internship_tests SET test_name=?, description=?, duration_minutes=?, passing_score=? WHERE id=?',
      [test_name, description, duration_minutes, passing_score, testId]
    );

    await db.query('DELETE FROM internship_test_questions WHERE test_id = ?', [testId]);
    if (Array.isArray(questions)) {
      const questionInserts = questions.map(q => [
        testId,
        q.question_text,
        q.question_type,
        JSON.stringify(q.options || null),
        q.correct_answer || null
      ]);
      await db.query(
        'INSERT INTO internship_test_questions (test_id, question_text, question_type, options, correct_answer) VALUES ?',
        [questionInserts]
      );
    }
    res.json({ message: 'Test updated' });
  } catch (err) {
    console.error('Failed to update test:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.get('/results/:studentId', async (req, res) => {
  const { studentId } = req.params;
  try {
    const [results] = await db.query('SELECT * FROM internship_test_results WHERE student_id = ?', [studentId]);
    res.json(results);
  } catch (err) {
    console.error('Failed to get test results:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
