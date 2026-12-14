const express = require('express');
const { createUser, isEmailTaken, isStudentIdTaken } = require('../store/users');
const { extractUserFields, validateUserInput } = require('../utils/validateUser');
const { runStudentRegistrationAutomation } = require('../services/registrationAutomation');

const router = express.Router();

/**
 * POST /api/students/register
 * Register a new student in Supabase.
 */
router.post('/register', async (req, res, next) => {
  try {
    const body = req.body || {};
    const error = validateUserInput(body, { requireStudentFields: true });
    if (error) {
      return res.status(400).json({ error });
    }

    const fields = extractUserFields(body);

    if (await isEmailTaken(fields.email)) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    if (await isStudentIdTaken(fields.studentId)) {
      return res.status(409).json({ error: 'Student ID is already registered.' });
    }

    const student = await createUser({
      name: fields.name,
      email: fields.email,
      mobileNumber: fields.mobileNumber,
      department: fields.department,
      studentId: fields.studentId,
      year: fields.year,
      role: 'student',
    });

    const automation = await runStudentRegistrationAutomation(student);

    return res.status(201).json({
      message: 'Student registered successfully.',
      user: student,
      qrCode: automation.qrCodeDataUrl,
      emailStatus: automation.email,
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email or student ID is already registered.' });
    }
    return next(err);
  }
});

module.exports = router;
