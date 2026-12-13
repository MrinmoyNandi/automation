const users = [];
let nextId = 1;

/**
 * Find a user's index in the in-memory store by numeric ID.
 */
function findIndexById(id) {
  return users.findIndex((user) => user.id === id);
}

/**
 * Parse and validate a route ID parameter.
 */
function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Check whether an email is already used by another user.
 */
function isEmailTaken(email, excludeId = null) {
  const normalized = email.trim().toLowerCase();
  return users.some(
    (user) => user.id !== excludeId && user.email.toLowerCase() === normalized
  );
}

/**
 * Return all users.
 */
function getAllUsers() {
  return users;
}

/**
 * Return a single user by ID, or null if not found.
 */
function getUserById(id) {
  const index = findIndexById(id);
  return index === -1 ? null : users[index];
}

/**
 * Create and store a new user.
 */
function createUser({ name, email, role = 'student' }) {
  const now = new Date().toISOString();
  const user = {
    id: nextId++,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: role.trim(),
    createdAt: now,
    updatedAt: now,
  };
  users.push(user);
  return user;
}

/**
 * Update an existing user by ID. Returns null if not found.
 */
function updateUser(id, updates) {
  const index = findIndexById(id);
  if (index === -1) return null;

  const existing = users[index];
  const updated = {
    ...existing,
    ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
    ...(updates.email !== undefined
      ? { email: updates.email.trim().toLowerCase() }
      : {}),
    ...(updates.role !== undefined ? { role: updates.role.trim() } : {}),
    updatedAt: new Date().toISOString(),
  };

  users[index] = updated;
  return updated;
}

/**
 * Delete a user by ID. Returns the deleted user or null if not found.
 */
function deleteUser(id) {
  const index = findIndexById(id);
  if (index === -1) return null;

  const [deleted] = users.splice(index, 1);
  return deleted;
}

module.exports = {
  parseId,
  isEmailTaken,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
