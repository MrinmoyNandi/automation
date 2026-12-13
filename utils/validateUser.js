function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validate user payload for create or update operations.
 * Returns an error message string, or null when valid.
 */
function validateUserInput(body, { partial = false, allowRole = false } = {}) {
  const { name, email, role } = body || {};

  if (!partial || name !== undefined) {
    if (!isNonEmptyString(name)) {
      return 'Valid "name" is required.';
    }
  }

  if (!partial || email !== undefined) {
    if (!isNonEmptyString(email)) {
      return 'Valid "email" is required.';
    }
  }

  if (allowRole && role !== undefined && !isNonEmptyString(role)) {
    return '"role" must be a non-empty string.';
  }

  if (partial && name === undefined && email === undefined && (!allowRole || role === undefined)) {
    return 'Provide at least one field to update.';
  }

  return null;
}

module.exports = {
  validateUserInput,
};
