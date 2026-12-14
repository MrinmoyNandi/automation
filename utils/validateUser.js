const VALID_YEARS = new Set(['1st', '2nd', '3rd', '4th', '5th', '6th']);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonEmptyId(value) {
  return (
    (typeof value === 'string' && value.trim().length > 0) ||
    (typeof value === 'number' && Number.isFinite(value))
  );
}

/**
 * Normalize incoming request body field aliases into a consistent object.
 */
function extractUserFields(body = {}) {
  const mobileNumber =
    body.mobileNumber !== undefined ? body.mobileNumber : body.mobile_number;
  const studentId =
    body.studentId !== undefined
      ? body.studentId
      : body.student_id !== undefined
      ? body.student_id
      : body.id;

  return {
    name: body.name,
    email: body.email,
    mobileNumber:
      mobileNumber !== undefined && mobileNumber !== null
        ? String(mobileNumber)
        : mobileNumber,
    department: body.department,
    studentId:
      studentId !== undefined && studentId !== null
        ? String(studentId)
        : studentId,
    year: body.year,
    role: body.role,
  };
}

/**
 * Validate user payload for create or update operations.
 * Returns an error message string, or null when valid.
 */
function validateUserInput(
  body,
  { partial = false, allowRole = false, requireStudentFields = false } = {}
) {
  const fields = extractUserFields(body);
  const { name, email, mobileNumber, department, studentId, year, role } = fields;

  if ((!partial || name !== undefined) && !isNonEmptyString(name)) {
    return 'Valid "name" is required.';
  }

  if ((!partial || email !== undefined) && !isNonEmptyString(email)) {
    return 'Valid "email" is required.';
  }

  if (requireStudentFields && !partial) {
    if (!isNonEmptyString(mobileNumber)) {
      return 'Valid "mobileNumber" is required.';
    }
    if (!isNonEmptyString(department)) {
      return 'Valid "department" is required.';
    }
    if (!isNonEmptyId(studentId)) {
      return 'Valid "id" (or "studentId") is required.';
    }
    if (!isNonEmptyString(year)) {
      return 'Valid "year" is required.';
    }
  }

  if (mobileNumber !== undefined && !isNonEmptyString(mobileNumber)) {
    return '"mobileNumber" must be a non-empty string.';
  }

  if (department !== undefined && !isNonEmptyString(department)) {
    return '"department" must be a non-empty string.';
  }

  if (studentId !== undefined && !isNonEmptyId(studentId)) {
    return '"id" (or "studentId") must be a non-empty string or number.';
  }

  if (year !== undefined && !VALID_YEARS.has(String(year).trim())) {
    return '"year" must be one of: 1st, 2nd, 3rd, 4th, 5th, 6th.';
  }

  if (allowRole && role !== undefined && !isNonEmptyString(role)) {
    return '"role" must be a non-empty string.';
  }

  if (
    partial &&
    name === undefined &&
    email === undefined &&
    mobileNumber === undefined &&
    department === undefined &&
    studentId === undefined &&
    year === undefined &&
    (!allowRole || role === undefined)
  ) {
    return 'Provide at least one field to update.';
  }

  return null;
}

module.exports = {
  VALID_YEARS,
  extractUserFields,
  validateUserInput,
};
