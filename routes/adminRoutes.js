const express = require('express');
const {
  parseId,
  isEmailTaken,
  isStudentIdTaken,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../store/users');
const { extractUserFields, validateUserInput } = require('../utils/validateUser');
const { runStudentRegistrationAutomation } = require('../services/registrationAutomation');

const router = express.Router();

/**
 * GET /api/admin/users
 * List all users.
 */
router.get('/users', async (req, res) => {
  const users = await getAllUsers();
  return res.json({ users });
});

/**
 * GET /api/admin/users/:id
 * Get a single user by ID.
 */
router.get('/users/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const user = await getUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({ user });
});

/**
 * POST /api/admin/users
 * Add a new user (defaults role to "student" if omitted).
 */
router.post('/users', async (req, res, next) => {
  try {
    const body = req.body || {};
    const error = validateUserInput(body, { allowRole: true });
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

    const user = await createUser({
      name: fields.name,
      email: fields.email,
      mobileNumber: fields.mobileNumber,
      department: fields.department,
      studentId: fields.studentId,
      year: fields.year,
      role: fields.role || 'student',
    });

    const automation =
      user.role === 'student'
        ? await runStudentRegistrationAutomation(user)
        : null;

    return res.status(201).json({
      message: 'User created successfully.',
      user,
      ...(automation
        ? { qrCode: automation.qrCodeDataUrl, emailStatus: automation.email }
        : {}),
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email or student ID is already registered.' });
    }
    return next(err);
  }
});

/**
 * Shared handler for PUT and PATCH /api/admin/users/:id.
 */
async function handleUpdateUser(req, res, next, { partial }) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }

    const body = req.body || {};
    const error = validateUserInput(body, { partial, allowRole: true });
    if (error) {
      return res.status(400).json({ error });
    }

    const fields = extractUserFields(body);

    if (fields.email !== undefined && (await isEmailTaken(fields.email, id))) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    if (
      fields.studentId !== undefined &&
      (await isStudentIdTaken(fields.studentId, id))
    ) {
      return res.status(409).json({ error: 'Student ID is already registered.' });
    }

    const updated = await updateUser(id, {
      name: fields.name,
      email: fields.email,
      mobileNumber: fields.mobileNumber,
      department: fields.department,
      studentId: fields.studentId,
      year: fields.year,
      role: fields.role,
    });
    if (!updated) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({
      message: 'User updated successfully.',
      user: updated,
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email or student ID is already registered.' });
    }
    return next(err);
  }
}

router.put('/users/:id', (req, res, next) =>
  handleUpdateUser(req, res, next, { partial: false })
);
router.patch('/users/:id', (req, res, next) =>
  handleUpdateUser(req, res, next, { partial: true })
);

/**
 * DELETE /api/admin/users/:id
 * Delete a user by ID.
 */
router.delete('/users/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const deleted = await deleteUser(id);
  if (!deleted) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({
    message: 'User deleted successfully.',
    user: deleted,
  });
});

module.exports = router;
