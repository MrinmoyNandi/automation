const crypto = require('crypto');

function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Extract admin API key from x-admin-api-key or Authorization Bearer header.
 */
function extractAdminKey(req) {
  const headerKey = req.get('x-admin-api-key');
  if (headerKey) return headerKey.trim();

  const authHeader = req.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return '';
}

/**
 * Protect admin routes with ADMIN_API_KEY.
 */
function requireAdminKey(req, res, next) {
  const expectedKey = process.env.ADMIN_API_KEY;
  if (!expectedKey) {
    return res
      .status(503)
      .json({ error: 'Admin API key is not configured on the server.' });
  }

  const providedKey = extractAdminKey(req);
  if (!providedKey) {
    return res
      .status(401)
      .json({ error: 'Unauthorized: missing admin API key.' });
  }

  if (!safeEqual(providedKey, expectedKey)) {
    return res
      .status(403)
      .json({ error: 'Forbidden: invalid admin API key.' });
  }

  return next();
}

module.exports = requireAdminKey;
