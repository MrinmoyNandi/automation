const { getSupabaseClient } = require('../lib/supabase');

const TABLE = 'users';
const USER_COLUMNS =
  'id, student_id, name, email, mobile_number, department, year, role, created_at, updated_at';

/**
 * Format a database row into the API user shape.
 */
function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    studentId: row.student_id,
    name: row.name,
    email: row.email,
    mobileNumber: row.mobile_number,
    department: row.department,
    year: row.year,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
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
async function isEmailTaken(email, excludeId = null) {
  const supabase = getSupabaseClient();
  const normalized = email.trim().toLowerCase();

  let query = supabase.from(TABLE).select('id').eq('email', normalized).limit(1);
  if (excludeId !== null) {
    query = query.neq('id', excludeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data.length > 0;
}

/**
 * Check whether a studentId is already used by another user.
 */
async function isStudentIdTaken(studentId, excludeId = null) {
  if (studentId === undefined || studentId === null) return false;
  const supabase = getSupabaseClient();
  const normalized = String(studentId).trim();

  let query = supabase
    .from(TABLE)
    .select('id')
    .eq('student_id', normalized)
    .limit(1);
  if (excludeId !== null) {
    query = query.neq('id', excludeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data.length > 0;
}

/**
 * Return all users ordered by ID.
 */
async function getAllUsers() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from(TABLE)
    .select(USER_COLUMNS)
    .order('id', { ascending: true });

  if (error) throw error;
  return data.map(formatUser);
}

/**
 * Return a single user by ID, or null if not found.
 */
async function getUserById(id) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from(TABLE)
    .select(USER_COLUMNS)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return formatUser(data);
}

/**
 * Create and store a new user in Supabase.
 */
async function createUser({
  name,
  email,
  mobileNumber = null,
  department = null,
  studentId = null,
  year = null,
  role = 'student',
}) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile_number: mobileNumber ? String(mobileNumber).trim() : null,
      department: department ? department.trim() : null,
      student_id: studentId ? String(studentId).trim() : null,
      year: year ? year.trim() : null,
      role: role.trim(),
    })
    .select(USER_COLUMNS)
    .single();

  if (error) throw error;
  return formatUser(data);
}

/**
 * Update an existing user by ID. Returns null if not found.
 */
async function updateUser(id, updates) {
  const supabase = getSupabaseClient();
  const patch = { updated_at: new Date().toISOString() };

  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.email !== undefined) patch.email = updates.email.trim().toLowerCase();
  if (updates.mobileNumber !== undefined) {
    patch.mobile_number = String(updates.mobileNumber).trim();
  }
  if (updates.department !== undefined) {
    patch.department = updates.department.trim();
  }
  if (updates.studentId !== undefined) {
    patch.student_id = String(updates.studentId).trim();
  }
  if (updates.year !== undefined) patch.year = updates.year.trim();
  if (updates.role !== undefined) patch.role = updates.role.trim();

  const { data, error } = await supabase
    .from(TABLE)
    .update(patch)
    .eq('id', id)
    .select(USER_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  return formatUser(data);
}

/**
 * Delete a user by ID. Returns the deleted user or null if not found.
 */
async function deleteUser(id) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', id)
    .select(USER_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  return formatUser(data);
}

module.exports = {
  parseId,
  isEmailTaken,
  isStudentIdTaken,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
