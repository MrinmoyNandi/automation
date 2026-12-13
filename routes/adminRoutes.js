const express = require('express');
const {
  parseId,
  isEmailTaken,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../store/users');
const { validateUserInput } = require('../utils/validateUser');

const router = express.Router();

/**
 * GET /api/admin/users
 * List all users.
 */
router.get('/users', (req, res) => {
  const users = getAllUsers();
  return res.json({ users });
});

/**
 * GET /api/admin/users/:id
 * Get a single user by ID.
 */
router.get('/users/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const user = getUserById(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({ user });
});

/**
 * POST /api/admin/users
 * Add a new user (defaults role to "student" if omitted).
 */
router.post('/users', (req, res) => {
  const body = req.body || {};
  const error = validateUserInput(body, { allowRole: true });
  if (error) {
    return res.status(400).json({ error });
  }

  if (isEmailTaken(body.email)) {
    return res.status(409).json({ error: 'Email is already registered.' });
  }

  const user = createUser({
    name: body.name,
    email: body.email,
    role: body.role || 'student',
  });

  return res.status(201).json({
    message: 'User created successfully.',
    user,
  });
});

/**
 * Shared handler for PUT and PATCH /api/admin/users/:id.
 */
function handleUpdateUser(req, res, { partial }) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const body = req.body || {};
  const error = validateUserInput(body, { partial, allowRole: true });
  if (error) {
    return res.status(400).json({ error });
  }

  if (body.email !== undefined && isEmailTaken(body.email, id)) {
    return res.status(409).json({ error: 'Email is already registered.' });
  }

  const updated = updateUser(id, {
    name: body.name,
    email: body.email,
    role: body.role,
  });
  if (!updated) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({
    message: 'User updated successfully.',
    user: updated,
  });
}

router.put('/users/:id', (req, res) => handleUpdateUser(req, res, { partial: false }));
router.patch('/users/:id', (req, res) => handleUpdateUser(req, res, { partial: true }));

/**
 * DELETE /api/admin/users/:id
 * Delete a user by ID.
 */
router.delete('/users/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }

  const deleted = deleteUser(id);
  if (!deleted) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({
    message: 'User deleted successfully.',
    user: deleted,
  });
});

module.exports = router;
