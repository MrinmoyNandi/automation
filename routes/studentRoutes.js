const express = require('express');
const { createUser, isEmailTaken } = require('../store/users');
const { validateUserInput } = require('../utils/validateUser');

const router = express.Router();

/**
 * POST /api/students/register
 * Register a new student.
 */
router.post('/register', (req, res) => {
  const body = req.body || {};
  const error = validateUserInput(body);
  if (error) {
    return res.status(400).json({ error });
  }

  if (isEmailTaken(body.email)) {
    return res.status(409).json({ error: 'Email is already registered.' });
  }

  const student = createUser({
    name: body.name,
    email: body.email,
    role: 'student',
  });

  return res.status(201).json({
    message: 'Student registered successfully.',
    user: student,
  });
});

module.exports = router;
